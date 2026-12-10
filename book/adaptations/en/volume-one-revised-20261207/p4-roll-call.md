# One Chair Left, Two Hands Reaching

One place left. A sees one. B sees one too. A writes an enrolment, and B writes another. They’re both eligible and neither has enrolled twice. There’s still only one chair. A rule against duplicate enrolments can’t stop these two people taking the same place.

We’ve counted the occupied places for the teacher. Now two people are changing the roll at once. Reading “one left” from the database tells us what we saw a moment ago. Who gets the chair depends on what the system can still do when it writes.

## Put one chair into two tables

Stay with our fictional weekend class and set out the conditions. The two schools share a PostgreSQL database. This example uses PostgreSQL 18 at Read Committed isolation. Enrolments and remaining places are in the same database. Student enrolments, cancellations and changes made by the course office all follow the same writing rules. The session’s capacity is fixed. The service has already checked the school and the student’s identity, and uses parameters within the authorised scope. The two tables in Code 21-1 only need to keep track of the seats. The session table leaves out fields such as the course ID. Accounts, courses and permissions belong to the rest of the application.

```sql
CREATE TABLE sessions (
  school_id text NOT NULL,
  session_id text NOT NULL,
  capacity integer NOT NULL CHECK (capacity >= 0),
  remaining integer NOT NULL,
  PRIMARY KEY (school_id, session_id),
  CHECK (remaining >= 0 AND remaining <= capacity)
);

CREATE TABLE enrolments (
  enrolment_id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  school_id text NOT NULL,
  session_id text NOT NULL,
  learner_id text NOT NULL,
  status text NOT NULL CHECK (status IN ('active', 'cancelled')),
  FOREIGN KEY (school_id, session_id)
    REFERENCES sessions (school_id, session_id)
);

CREATE UNIQUE INDEX one_active_place_per_learner
  ON enrolments (school_id, session_id, learner_id)
  WHERE status = 'active';

INSERT INTO sessions VALUES ('school-a', 's-8', 1, 1);
```

*Code 21-1. The session and enrolment tables, with a starting session that has one place.*

The first table holds sessions. `school-a` is School A, and `s-8` is its Saturday session. This row has a capacity of one and one place remaining. The enrolment table is empty. We’ll give our two students the IDs `learner-a` and `learner-b`. Both want this session at School A. School B has its own sessions. The database generates the enrolment ID. The school and session make a key together. If the other school uses `s-8` as well, it doesn’t get to take one of School A’s chairs. The foreign key requires every enrolment to refer to an existing session at the same school. [PostgreSQL 18 on constraints](https://www.postgresql.org/docs/18/ddl-constraints.html)

Figure 21-1 shows how the records relate. Every enrolment refers to one existing session. A session can have no enrolments or any number of enrolment records.

> **Figure 21-1, text version.** The school ID and session ID in an enrolment refer to the corresponding pair in the session table’s composite primary key. A session can have zero or many enrolment records. Its row also records capacity and places remaining.

Both IDs have to match. The arrow in the figure shows the foreign-key reference. It tells us nothing about SQL execution order or which row is locked.

The last index only covers active enrolments. Cancelled records can stay in the table. A student can have at most one active record for the same session. If uniqueness covered the entire history, Lin could cancel one day and find yesterday’s name barring the door when he comes back. [PostgreSQL 18 on partial indexes](https://www.postgresql.org/docs/18/indexes-partial.html)

There’s another rule to keep. At each commit, remaining places plus active enrolments should equal capacity for the same school and session. The range check prevents a negative count. The partial unique index stops one person holding two places at the same time. The relationship between the counts in the two tables depends on how the application does the work.

## Slow down both clocks

Give A and B a column each and let them write one line at a time. Start with the version in Table 21-1, where the count goes wrong.

| Step | A | B | Committed places remaining and roll |
| --- | --- | --- | --- |
| 1 | Reads one place remaining | | One place, empty roll |
| 2 | | Also reads one place remaining | One place, empty roll |
| 3 | Writes A’s enrolment, sets remaining to zero and commits | | No places, A |
| 4 | | Uses the old result, writes B’s enrolment, sets remaining to zero and commits | No places, A and B |

*Table 21-1. Both students act on an old count and one place goes to two people.*

The count never goes below zero. Neither name appears twice. B writes back a zero calculated from the old count, overwriting the effect of A’s deduction. That’s a **lost update**. Checking that the number isn’t negative only gets us so far. Zero remaining plus two on the roll makes two. There’s one chair in the room.

This time have the database check for a place as it changes the session row. Code 21-2 is a piece of SQL the application sends to the database. Both requests bind `school-a` to `$1` and `s-8` to `$2`. They’re after the same row. Deduct one only when the condition matches. `RETURNING` gives the application the changed row. It has to look to see whether there is one.

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

UPDATE sessions
SET remaining = remaining - 1
WHERE school_id = $1 AND session_id = $2
  AND remaining > 0
RETURNING remaining;
```

*Code 21-2. In the transaction, deduct a place only if one is still available.*

Pause here. A can see zero left as soon as the update finishes, but hasn’t committed. The update takes a **row-level lock** on the session. B tries to change the same row and waits for A’s transaction to end. If A commits, B checks the condition again on the updated row. Zero isn’t greater than zero, so B changes no rows. This is how an update on the same row behaves at this isolation level. It doesn’t settle every race a more complex query can get into. [PostgreSQL 18 on Read Committed](https://www.postgresql.org/docs/18/transaction-iso.html#XACT-READ-COMMITTED)

After A gets a row back, Code 21-3 writes the enrolment in the same transaction. The INSERT uses the same school and session for `$1` and `$2`. `$3` is the authorised student ID. A uses `learner-a`. If B gets to the branch that can enrol them, B uses `learner-b`.

```sql
INSERT INTO enrolments (school_id, session_id, learner_id, status)
VALUES ($1, $2, $3, 'active')
RETURNING enrolment_id;

COMMIT;
```

*Code 21-3. Write the active enrolment and commit it in the same transaction.*

Only a successful update leads here. We use no savepoints. If the INSERT fails, the database aborts the transaction, undoing the earlier deduction. The application should still issue `ROLLBACK` to exit the failed transaction before querying again. The application binds parameters and chooses a branch based on the returned rows. Pasting the blocks in order would skip that decision. Code 21-4 shows the branches the caller needs.

```text
Start the transaction
Try to deduct one place conditionally
  One row returned → try to insert an active enrolment
                       Insert succeeds → commit → return the enrolment ID only if the commit succeeds
                       Insert fails → roll back the whole transaction
  Zero rows returned → roll back and end this attempt
After a constraint conflict or zero rows, to explain the current state:
  Start a new read-only transaction on the authoritative database
  Read the session and the student's current active enrolment
  Commit the read-only transaction when done
```

*Code 21-4. The application chooses the next step from the row count and the insert result.*

If A’s INSERT fails, B can go ahead once the database aborts that transaction and releases the lock. Here the database handles that when it processes the error. B doesn’t have to wait for A’s application to send `ROLLBACK` afterwards. The deduction has been undone, so there’s a place for B to take and an enrolment to write. Either route gives the chair to one person.

> **Figure 21-2, text version.** Both students try to update the same session row, starting with one place left. A deducts the place and has yet to commit. B tries to update and waits for A’s transaction to end. In this branch A writes the enrolment and commits. B checks the updated count, updates zero rows and rolls back.

After the commit branch in Figure 21-2, `sessions` has zero places for `school-a / s-8`. `enrolments` has one active row for `learner-a` at that school and session. If A’s write fails and B succeeds, there are still zero places and the active record belongs to `learner-b`. The rolled-back transaction leaves neither a live enrolment nor a missing chair.

The arrows in Figure 21-2 show the order in the commit branch. There’s no fixed length to the wait. If the database detects a deadlock or the operation reaches a lock timeout, end and roll back the failed attempt first. For a retryable error, start from the top of the transaction, check again and limit how often and how quickly you retry. Repeating an old answer of “one” a hundred times won’t make it any more current. Having every entry point take locks in the same order reduces the chance of two transactions waiting on each other. [PostgreSQL 18 on locks and deadlocks](https://www.postgresql.org/docs/18/explicit-locking.html)

## Zero rows changed. The person at the door might already have a seat

A takes the last chair. His phone doesn’t get a reply, so he presses again. The conditional update returns zero rows. If the application immediately says, “We’re full. You didn’t get in,” the two attempts have given him opposite advice about his afternoon.

Issue `ROLLBACK` to end this update transaction. Start a new read-only transaction on the authoritative database. In one query, read the session and this student’s current active enrolment. Code 21-5 uses the same tables and IDs. Check the identity before binding the parameters.

```sql
BEGIN ISOLATION LEVEL READ COMMITTED READ ONLY;

SELECT s.remaining, e.enrolment_id
FROM sessions AS s
LEFT JOIN enrolments AS e
  ON e.school_id = s.school_id
 AND e.session_id = s.session_id
 AND e.learner_id = $3
 AND e.status = 'active'
WHERE s.school_id = $1 AND s.session_id = $2;

COMMIT;
```

*Code 21-5. Read the session and this student’s current active enrolment in a new read-only transaction.*

Table 21-2 tells us what one query could see at the time. Someone could cancel immediately after it returns. The page can say when it checked. To try for a place again, use a fresh conditional write.

| What came back | What we can tell the student | What we still don’t know |
| --- | --- | --- |
| The student has an active enrolment ID | You were on the roll when we checked | Whether it came from that last request |
| No active enrolment for this student, zero places | You weren’t on the roll and the session was full when we checked | Whether an earlier request succeeded and was later cancelled |
| No active enrolment for this student, places available | There was room when we checked. The write we just rolled back added no enrolment | Whether another confirmed attempt will get a place |
| No session row | We couldn’t find that session in the permitted scope | Whether it was withdrawn or the parameters or permissions changed |
| The query failed or its result is unknown | We can’t check yet. Keep the original operation details | Both the current state and the earlier request’s result |

*Table 21-2. What the readback can say and what still needs checking.*

Try another kind of repeat. Start with two places and let the same student open two windows. The first transaction commits and uses one place. The second deducts one too, but its INSERT hits the uniqueness rule for active enrolments. There are no savepoints here. The database aborts the second transaction and undoes its deduction. A query in that failed transaction is rejected. The application has to issue `ROLLBACK` to exit it, then open a new read-only transaction to check the roll. The student has one place and one remains. If the application committed the deduction in a separate transaction and the enrolment insert then failed, the teacher could end up with a chair no one will sit in.

The new query only answers what’s true now. If A was enrolled and then cancelled, finding no active entry today doesn’t show that the old commit never happened. When a commit reply goes missing, finding out what happened on that particular attempt still takes a stable operation ID and a recorded final outcome. Part V takes up that receipt. An enrolment ID names one enrolment. It isn’t a history of each request that touched it.

## Cancel once. How many chairs come back?

A wants to cancel. Check who he is and which enrolment he has chosen to cancel. The service knows its school and session. Always lock the session row before changing the enrolment row. Code 21-6 uses `FOR UPDATE` to lock the same session row explicitly before changing the enrolment. Every entry point follows that order. If an enrolment comes carrying the session while a cancellation comes carrying the roll, both could wait for the other. Then it’s the database’s turn to break up the argument.

```sql
BEGIN ISOLATION LEVEL READ COMMITTED;

SELECT session_id FROM sessions
WHERE school_id = $1 AND session_id = $2
FOR UPDATE;

UPDATE enrolments SET status = 'cancelled'
WHERE school_id = $1 AND session_id = $2
  AND learner_id = $3 AND enrolment_id = $4
  AND status = 'active'
RETURNING enrolment_id;
```

*Code 21-6. Lock the session and change the specified active enrolment.*

`$4` is the ID of the enrolment this student confirmed they want to cancel. If there’s no session row, roll back and stop. Once the session is locked, see whether the second statement changed an active enrolment. One row leads to Code 21-7. When zero rows return, end the transaction. Here we always use `ROLLBACK` on that branch and leave the count alone.

```sql
UPDATE sessions SET remaining = remaining + 1
WHERE school_id = $1 AND session_id = $2;

COMMIT;
```

*Code 21-7. Once an enrolment changes, put one place back and commit.*

Putting the place back has to update one row too. If it has definitely failed before commit, roll everything back. If the commit itself is uncertain, look up the original operation. A missing reply doesn’t tell you it rolled back. The first cancellation moves the enrolment from active to cancelled and restores a place. Repeat the same enrolment ID and the condition no longer matches. Zero rows change and the count stays put. If the student later decides to enrol again, the new active enrolment gets its own ID. A late cancellation still refers to the old one. It can’t undo today’s decision. If one cancellation request could conjure a new chair each time it arrived, Ms Wang would have some explaining to do at the furniture shop.

| Action for the same session | Initial remaining / active | Remaining / active after commit |
| --- | --- | --- |
| Two students compete for one seat. Only A enrols | 1 / 0 | 0 / 1 |
| A already has the last seat and tries again | 0 / 1 | 0 / 1 |
| Capacity two, one student with two windows | 2 / 0 | 1 / 1 |
| Cancel A’s active enrolment once | 0 / 1 | 1 / 0 |
| Cancel the same enrolment again | 1 / 0 | 1 / 0 |

*Table 21-3. Places remaining and active enrolments before and after each example.*

Each line in Table 21-3 starts from its own stated conditions. Add the places remaining and the active count and you always get back to that line’s capacity.

## What kind of bad luck do those four letters cover?

A deducts a place but can’t write the enrolment. Rolling back brings the chair back. That’s **atomicity**. We defined a relationship between places and enrolments and require it to hold before and after each commit. That’s **consistency**. Unique indexes, foreign keys and check constraints enforce the parts they can express. The cross-table sum still depends on the business operations in the transaction. If the teacher’s admin page bypasses those operations and inserts an enrolment directly, the declarative constraints may miss the extra person.

Swap the chair for two balances. Take two fictional accounts in the same database. Lin sends 20 yuan from account A to account B. There are no fees or currency conversions. One row goes from 100 to 80 and the other from 40 to 60, both in one transaction. If the first row is debited and something fails before the second is credited, rolling back restores the first balance. Check the results in Table 21-4. There’s no line on which the 20 yuan has gone missing.

| When you check | Account A (yuan) | Account B (yuan) | Total (yuan) |
| --- | --- | --- | --- |
| Before the transfer | 100 | 40 | 140 |
| Both rows updated and committed | 80 | 60 | 140 |
| Failure after debit, before credit, rolled back | 100 | 40 | 140 |

*Table 21-4. A fictional transfer in one database, after commit or rollback.*

Across banks, each keeps its own books. A transaction at one bank can’t reach the balance row in the other bank’s database. If the button says the transfer failed and the person on the other end says it arrived, look up the receipt for that transfer. We’ll do that in [Which Number Do I Use When I Try Again?](./p5-receipt.md)

B waits for A’s transaction to end before checking again. That has to do with **isolation**. We’ve put the database and its isolation level on the table. Go back to the branch where A rolls back and B takes the last place and commits. For **durability**, check that B’s enrolment is still there after the system restarts. Recovery depends on the database configuration, storage and which failure you’re testing. One successful application restart doesn’t show that the database recovers from every failure. Atomicity, consistency, isolation and durability are commonly called **ACID**.

To check it, pause two independent connections just before they compete for the same row. Release them in order and look at the final count and roll. Deliberately roll back the first transaction before it inserts an enrolment and see which place the second gets. The waiting and rechecking in this chapter were traced against the PostgreSQL 18 documentation. They weren’t run on a database. If you run it, record the database version, the isolation setting and what commits. You can also try failing before commit, losing the reply after commit and losing the database itself. Call all three “the network went down” and the next discussion about trying again may end up with three reasonable answers to three different questions.

Try to avoid holding the session lock while asking a distant mail service to send the confirmation. If the mail takes three seconds, the next few students spend those seconds waiting too. Record the business change and arrange the work that has to follow, then finish the transaction. Mail delivery has failures of its own to handle.

The teacher can put out chairs from the active roll now. But A still has the old course title on the confirmation he saved. The office has just renamed the course. What should today’s roll say, and what should yesterday’s receipt say? Next comes the question of who gets to change each record.

[Back to Two Students, Three Handouts. How Did We Count Six Enrolments?](./p4-last-seat.md)
