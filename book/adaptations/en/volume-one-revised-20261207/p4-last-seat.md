# Two Students, Three Handouts. How Did We Count Six Enrolments?

The teacher hands you the weekend roll. It plainly has two names. The course summary in the staff console has “Six enrolled” written very neatly across it. You count the two, count the six and are glad you haven’t asked your friend to carry in another four chairs.

In this fictional catalogue, a course has an ID. An enrolment connects one student to a scheduled session. A handout has its own ID and belongs to a course. Course titles can match and session times can change. Turning the title and time into a name that’s meant to last forever seems a little trusting of the course office. Use stable identifiers to join the records, foreign keys to require a reference to a real record, and a uniqueness rule to allow a student at most one active enrolment per session. If cancellations and returns need to stay on file, keep history separately or apply the constraint only to active rows. There’s a fair distance from all that to “the button calls Save”.

If all you’re doing is showing a card, you could store the course in a document with its title and handout list, then read it in one go. If every class has a copy of the same handout title, a rename means finding every copy. If you only store its ID, it takes one change, but displaying the title needs another read or a join. Relational tables can have precomputed summaries. Documents can refer to other documents. Either way, the two schools still need to keep their records separate, maintain the remaining places for each session and prevent duplicate active enrolments. Stuffing the roll into a large document won’t settle an argument between two people trying to enrol at the same time.

## What does one row stand for?

Look at one school, one course and its only session. It has two active enrolments and three handouts. Join the course to both detail tables and the first student meets three handouts. So does the second. All six rows are real. Each stands for an enrolment paired with a handout. What one row is meant to represent is the query’s **grain**. When both detail tables have several rows for the same course, the join multiplies them. Count up the rows and the fastest query in the world still won’t beat the teacher’s fingers.

If the question is how many active enrolments a session has, bring it back to that grain. Code 20-1 counts active enrolments directly within the stated scope. The database driver binds the named parameters. [One Chair Left, Two Hands Reaching](./p4-roll-call.md) uses PostgreSQL’s positional parameters such as `$1`. Which form to write depends on the interface you’re using.

```sql
SELECT COUNT(*) AS enrolled
FROM enrolments
WHERE school_id = :school
  AND session_id = :session
  AND status = 'active';
```

*Code 20-1. Count active enrolments for this school and session directly from the enrolment table.*

To show the handout count on the same card, aggregate each side to its proper grain, by course or by session, before joining the smaller results. To keep courses with no enrolments, start from the course side of an outer join. If you only join sessions to individual enrolments, the empty session still has one output row, with NULL on the enrolment side. `COUNT(*)` gives you one. Count non-null enrolment primary keys and you get zero. But join individual handouts as well and every non-null enrolment key still appears three times. Fixing the zero for the empty session won’t fix the duplicates for the occupied one. [PostgreSQL 18 on outer joins](https://www.postgresql.org/docs/18/queries-table-expressions.html#QUERIES-JOIN) · [PostgreSQL 18 on the two forms of COUNT](https://www.postgresql.org/docs/18/functions-aggregate.html)

Put a card for a session with no enrolments on the table. It’s easier to see the difference there than in six rows of activity.

An ORM can map these relationships into objects that feel quite natural to read. If it looks up the count every time it draws a card, check what the application actually sent to the database. An index can cut down the rows a database needs to examine. Whether it uses the index and how much it reads depend on the plan, the distribution of data and the load. A connection pool only has so many connections. Dozens of small queries can still form a long queue.

Give input only the job it’s meant to do. Pass the title a student searches for as a bound value so their input doesn’t run as part of the statement. That guards against **SQL injection**. For a choice like “Latest sessions”, use an allow-list that maps supported choices to predefined columns and sort directions. Ask the caller to correct a value you don’t recognise. Order is part of a query’s structure. Binding arbitrary text as a value doesn’t turn it into a column you can trust. The school parameter also has to come from a scope the service has already verified. A database can faithfully execute a query written for the wrong school. Its reliability can be a little alarming that way.

## Two detail tables meet in one classroom

Make the simplest possible table for Ms Wang. Put A, B and C on three cards for the handouts, then put Lin and Chen on two enrolment slips. Handouts belong to the course. Enrolments belong to a session. As there’s only a Saturday session at the moment, it’s tempting to treat all five as one kind of thing. On the screen they’re all tucked under “Weekend Photography”, anyway. Pair them up in Table 20-1.

| Student’s enrolment | Handout | What this row tells us |
| --- | --- | --- |
| Lin, Saturday | A | Lin’s session comes with A |
| Lin, Saturday | B | Lin’s session comes with B |
| Lin, Saturday | C | Lin’s session comes with C |
| Chen, Saturday | A | Chen’s session comes with A |
| Chen, Saturday | B | Chen’s session comes with B |
| Chen, Saturday | C | Chen’s session comes with C |

*Table 20-1. Each student’s enrolment is paired with each of the three handouts.*

Every line is true. Which one says there are six students? It’s a good list if the organiser wants to tell two people which three handouts to read. For the teacher carrying chairs, the two enrolment slips are enough. A query can be wrong without returning anything absurd. Sometimes it gives a perfectly good answer to the wrong person.

Here’s a tempting patch. Count distinct student IDs. Saturday gives two. Now add a Sunday session and have Lin enrol in that as well. The teacher wants to know how many places are taken across the weekend. Lin takes two seats, one on Saturday and one on Sunday. Distinct students across the whole course give him one. That’s three occupied places and two distinct students with active enrolments. If Ms Wang wants the latter, distinct students is the right count. Did either turn up on the day? Check attendance separately. Before reaching for `DISTINCT` to cover those six rows, ask Ms Wang to read the question again.

Lin enrolled for Sunday morning. There’s also a Sunday afternoon session with nobody in it yet. Put that card in the summary too. Start with all the sessions and then find the active enrolments for each one. Keep a row even for the session with no matches. If you apply the active-enrolment filter to the final results, you can lose the empty session altogether. Filter active rows on the enrolment side, count per session, then attach the counts to the sessions. With no matching count, show zero. That zero means this query succeeded and found no active enrolments in the scope it could see. If the enrolment database isn’t reachable but the timetable still is, say the count is temporarily unavailable. Substitute the same zero and Ms Wang will cheerfully carry the chairs away.

Ms Wang spreads out Saturday, Sunday morning and Sunday afternoon. Each card needs its occupied places and the handout count for the whole course. Count each side first and join them afterwards. The example only shows fields needed for the three relationships. The service selects sessions from a course the caller can see and uses verified school and course parameters. In this example, `handouts` has one row per current course handout.

```sql
WITH chosen_sessions AS (
  SELECT school_id, course_id, session_id
  FROM sessions
  WHERE school_id = :school AND course_id = :course
), active_by_session AS (
  SELECT e.school_id, e.session_id, COUNT(*) AS enrolled
  FROM enrolments AS e
  JOIN chosen_sessions AS s
    ON s.school_id = e.school_id AND s.session_id = e.session_id
  WHERE e.status = 'active'
  GROUP BY e.school_id, e.session_id
), handouts_by_course AS (
  SELECT school_id, course_id, COUNT(*) AS handouts
  FROM handouts
  WHERE school_id = :school AND course_id = :course
  GROUP BY school_id, course_id
)
SELECT s.session_id, COALESCE(e.enrolled, 0) AS enrolled,
       COALESCE(h.handouts, 0) AS handouts
FROM chosen_sessions AS s
LEFT JOIN active_by_session AS e
  ON e.school_id = s.school_id AND e.session_id = s.session_id
LEFT JOIN handouts_by_course AS h
  ON h.school_id = s.school_id AND h.course_id = s.course_id;
```

*Code 20-2. Count enrolments by session and handouts by course, then join the counts back to the three session cards.*

Read the cards as Saturday, Sunday morning and Sunday afternoon. Occupied places are 2, 1 and 0. All three cards show three handouts. Each three belongs to the same course. Add them up and the bookcase still won’t gain six books. If the school next door happens to use the same course and session IDs, the joins still distinguish the schools. The caller puts the cards into the order the product wants. Here we’re checking the count against each ID.

## Ask what the database was asked to find

Ms Wang opens the courses page. The first screen has twenty sessions, each with its enrolment count. A colleague wrote a neat loop: read the twenty sessions, then ask the ORM for enrolments for each one. The browser makes one page request. The database gets one query for sessions and twenty for enrolments. One plus twenty is twenty-one. That’s the **N+1 query** problem. With only a few records in the test database, everything can be so quick you can’t be bothered counting.

Keep the same conditions, record the statements that actually reach the database and how long they take, then try another way. Find the sessions the teacher can see on this page, count the enrolments for that set of IDs by session and put each count back on its own card. Keep the school scope, count only active enrolments and retain cards without a match. Suppose all twenty queries used to be right, and the single new one counts students from the school next door. You’ve saved some time on the way to the wrong answer.

For a query that filters by school, session and status, a suitable index may narrow down the records to inspect. The database still weighs up table size, distribution and the cost of fetching the rows. A full scan can make sense when the test table has a dozen rows. When you record a plan, note the parameters, the number of matches, how much data it actually read and how many teachers had the same page open. Another index on the enrolment table has to be maintained on every relevant write. If Ms Wang opens the summary once a day while enrolments change ten thousand times, keeping an instant count for the whole school might not be worth it.

Next time you’re given an enrolment count, pick a session and try the check from Code 20-2. Add one more handout to its course. Does the active count for that session still match the roll?

One compromise is to show a summary from a few minutes ago on the dashboard and say when it was updated. To give away the last place, still use the authoritative enrolment records. Another is to count only the twenty sessions in front of the teacher and wait until she turns the page to count the next lot. Both give the database a breather. Only the first changes how up to date we promise to be. For a rough idea of how many chairs to put out, the teacher can live with the figure from five minutes ago. When Lin reaches for the last place, a prettier old report won’t help. His turn now.

[Back to Two Clicks. How Many Chairs Shall We Put Out?](./p4-enrolment-events.md)
