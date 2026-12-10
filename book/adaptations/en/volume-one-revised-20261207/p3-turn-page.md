# Why Is That Course on the Second Page Too?

The old catalogue fit on one screen. The service could tell us that nothing matched, or that it hadn’t finished the search. Then Jo in the course office imported School A’s courses from last term. The catalogue ran to several screens. Lin read the first page over lunch. When he comes back and presses Next, we need a way to remember where he left off.

Say the courses are published newest first and ordered by ID when they share a date. Call them A, B, C and D in that order. Give the student two at a time. The first page has already delivered A and B when someone publishes a new course, E, at the top.

Write down A and B, the ones the student has seen. The catalogue now goes E, A, B, C, D. If the second page means “skip the first two courses on the current list”, it skips E and A and returns B and C. This is **offset pagination**. The student could be forgiven for thinking the phone jumped backwards. There’s B again, and D still hasn’t turned up. At a large offset, the database still has to work through the skipped rows. [PostgreSQL 18 on LIMIT and OFFSET](https://www.postgresql.org/docs/18/queries-limit.html)

Another option is to send a cursor with the first page, marking B’s position in the sort order. This is **keyset pagination**. The student comes back with the cursor, uses the same filters and order and takes two from after B. That gives them C and D. The new course E is ahead of their place and never appears on those two pages. That’s what we agreed. If a course moves in the ordering, gets taken down or the student changes the filter, the bookmark gives no guarantee that the pages make up the catalogue as it stood at one instant. To print a complete catalogue from a particular time, agree on a snapshot or fixed version and how long it stays available.

Before changing the contract, go back to the callers that already rely on it and see what they do. An old page that only reads `items` may ignore an optional next-page marker. It may still parse the reply quite happily while quietly showing fewer courses than it promised. You can keep the old entry point and add a paged one, or have callers opt in to pagination and migrate them over time. Whether you organise requests around resources, remote methods or queries that let callers select fields, someone still has to ask what the old caller will make of this reply. Try the old page without a cursor and see if anyone’s been left at the station.

## Three courses on one day. Does the bookmark still work?

Try a simplified sort key. A, B and C were published on Wednesday. D came out on Tuesday. Put just Wednesday into the cursor. The first page returns A and B. Where do you start when someone brings Wednesday back for the next page? “Earlier than Wednesday” misses C. “Wednesday or earlier” can give you A and B again. It might have worked when there were only two courses a day. Wait until the course office does another bulk import.

Publish a stable order. Use course ID to break ties on a date. The service takes the date and ID from the last row of the first page and puts both into the continuation condition. It starts strictly after that pair next time. The client can keep the bookmark the service returns. It doesn’t have to learn to make its own. The bookmark also needs to belong to this sort and filter. Switch to sorting by title and Lin starts at the beginning. In School A’s catalogue, the local ID gives a stable order within a day. School B might publish a course with the same date and ID. On every request, check the current account’s access to the school first, then check that the bookmark belongs to that catalogue. When Lin switches to School B, check his access there again. He starts on the first page without sending the old bookmark. If there’s another page, he follows the new cursor the service returns for School B.

Write a query you can check against the example. A, B and C have IDs `c-19`, `c-18` and `c-17`, all published on Wednesday. D is Tuesday’s `c-16`. This small catalogue contains only published courses in the permitted scope. Here `published_at` is a `DATE`, so all three Wednesday courses store exactly the same value for the date. Neither the date nor the ID is null. A course ID is unique within a school. The first query has no bookmark, so leave the continuation condition out. For the next page, bind Wednesday and `c-18` from the last row to `$1` and `$2`, and the authorised School A ID to `$3`. Keep the visibility scope and the other filters from the first query.

```sql
SELECT published_at, course_id
FROM published_courses
WHERE school_id = $3
  AND (published_at, course_id) < ($1, $2)
ORDER BY published_at DESC, course_id DESC
LIMIT 2;
```

*Code 14-1. Keep the school and order fixed and take two courses after the cursor.*

Compare the date first. For an equal date, compare the ID. Wednesday’s `c-17` gets through, then Tuesday’s `c-16`. Even a Wednesday `c-17` at School B stays out of this page. Store only Wednesday and we’re back to losing C again. [PostgreSQL 18 on row comparisons](https://www.postgresql.org/docs/18/functions-comparisons.html#ROW-WISE-COMPARISON)

Try another one. The page says “5 courses in all”. Lin puts his phone down to get a glass of water. A teacher takes down a course while he’s away. When he comes back, four are left. Is that a bug? It depends on what five was meant to say. If it counted matches at the time of the first query, give the count a time. Most people looking for a course would rather see the four still available than go after the one that’s stopped running. If the course office needs to print School A’s catalogue as it was at nine, give them a fixed version, a time it was made and a rule for which export gets later changes. Let them start a fresh export if the version expires. Give every casual search a long-lived snapshot and a Next button can turn into the school’s most expensive collection.

Lin finally gets to the last page. D comes back with no next-page marker, so the page can take Next away. Leave room for services that return a short page and still have more to show, because of permission filtering or internal batches. If the service temporarily can’t deliver C and D, keep A and B where they are and let Lin retry that page. Clear the list and turn the failure into “0 courses found”, and the empty array we spent the last chapter working out has come in the back door again.

To see whether the new API still works with the old page, have two colleagues act it out with the same paper catalogue. One inserts courses, takes them down and changes dates. The other only gets the bookmarks and courses the application sends. Fix the order first. Then change the filter, sign out and switch schools. Which trips carry on, and which have to start again? When they reach School B, Jo goes back to the first page. Next she wants a handout from one of its courses. Remembering just the title can still send her to the wrong classroom.

[Back to Did We Find No Courses, or Did the Search Fail?](./04-api-contract.md)
