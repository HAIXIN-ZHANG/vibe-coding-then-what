# Did We Find No Courses, or Did the Search Fail?

You’re looking for an introductory course on HTTP. Type the keyword, choose “Introductory” and press Search. A moment later the page tells you, “No courses found.”

You might clear the level filter and try a shorter keyword. If that gets you nowhere, you’ll look somewhere else. It’s one line on the page and it’s already decided quite a lot about what you’ll do next.

Suppose there are plenty of courses. This search simply failed to get a usable result. You can spend a surprising amount of time polishing the keyword while the page politely and reliably hands the problem back to the search box.

We’ll use a separate, small catalogue on our fictional course site, just for the HTTP example. The search reads public courses and leaves enrolments and other business records alone. For now it handles one set of search conditions at a time. Each successful result is complete, with no pages or partial lists.

## Agree on what we’re looking for

“Search courses” sounds clear enough until someone starts writing it. Does the keyword search the title, or the teacher’s bio as well? Is “Introductory” a category or a judgement about whether it suits this student? What happens when the level is missing? What if someone supplies a value the service has never heard of?

These can be small decisions. The page and the service need to make the same ones. Here we call the request address, inputs and results the **API**. The **API contract** is what both sides agree about their shape, meaning and treatment.

In this example the keyword searches titles. Trim the whitespace at both ends and there still has to be something there. Level is an additional filter. Choose “Introductory” and the search looks through courses marked introductory in the catalogue. The label says nothing about your ability or whether you’ll enjoy every result. Both conditions have to hold.

Code 13-1 shows this search.

```text
GET /api/courses?q=HTTP&level=intro
```

*Code 13-1. Search for a keyword in the title at the introductory level.*

Use `q` for the title keyword and `level` for the level. This API accepts just `intro` and `advanced`. Leave `level` out and the search runs without a level filter. If the value is unknown, the service reports a parameter that doesn’t match the contract. Treating it as “All levels” could give the student the answer to a rather different question from the one they asked.

The request now means something the server can act on. Check the input, query the current public catalogue for the title and level, then shape the result for the page. The page can leave the database tables to the service. It still needs to know what to do with the reply.

Try `GET /api/courses?q=HTTP&level=expert`. That request fails the first check. By this API’s contract the service rejects it before searching, returns HTTP `400`, and gives the page the error code in Code 13-2.

```json
{
  "error": {
    "code": "INVALID_LEVEL"
  }
}
```

*Code 13-2. The level is invalid. The search hasn’t run.*

The page can keep “HTTP” and say “Choose Introductory or Advanced, or clear the level filter.” The student can fix it and search again. This API is the one that promises that `400` response and that error code. If the query succeeds and nothing matches, the page can say there were no results. If the service fails or no usable reply comes back, explain that the search didn’t get a result. There’s no evidence here that the student should change the level.

## Fields the page can act on

Suppose the search succeeds and finds one course. The contract gives a successful search HTTP `200`. Code 13-3 shows the JSON response.

```json
{
  "items": [
    {
      "id": "c-17",
      "title": "Introduction to HTTP"
    }
  ]
}
```

*Code 13-3. The search found one course. The ID and title do different jobs.*

`items` is the list for this particular search. In this small catalogue, without pagination, it contains all courses that match the current conditions. Every item has a non-empty string for `id` and for `title`. One identifies the course and the other gives the reader its name.

The two fields look much alike on paper. “Introduction to HTTP” gives the student something to recognise. The ID gives the page something to use when the student opens the details. “First in the list” may mean a different course tomorrow.

The database column names can stay in the database. The service can turn its internal records into these two fields before it replies. The contract describes what crosses this boundary. The database, service and page can each organise their own work.

Follow one ordinary search. The page sends meaningful conditions. The service checks and applies them, then hands back the result in the agreed shape. The page gives the student one course card they can open. We’ve found this public course in this search. Booking, availability and whether it will still be there next week are separate promises.

Add another course called “Introduction to HTTP”, also marked introductory, with ID `c-28`. The same search now gives two cards with the same title. When someone opens one, the page needs the ID on the one they pressed. Even the spaces in these titles match. Now you can see what the ID is doing.

## An empty result is still a result

Change the conditions to something the catalogue really doesn’t have. The search completes as agreed and the service can still return `200`. In Code 13-4, the list is empty.

```json
{
  "items": []
}
```

*Code 13-4. The search completed. Nothing matches these conditions.*

The page can say, “No courses match your search.” The student can shorten the keyword or relax the level filter in light of something we just learnt. It’s a statement about this search in the current public catalogue. There may be a perfectly good HTTP class down the road.

Now let the query fail to complete. The service might be down for scheduled maintenance. This example returns HTTP `503` with the error code in Code 13-5.

```json
{
  "error": {
    "code": "SEARCH_UNAVAILABLE"
  }
}
```

*Code 13-5. The search could not complete during maintenance.*

`503 Service Unavailable` can mean the service temporarily cannot handle the request because of overload or scheduled maintenance. We’re using the maintenance case here. `SEARCH_UNAVAILABLE` is our application’s error code. Other APIs may use something different. It promises no particular time for recovery. [RFC 9110 §15.6.4](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.6.4)

Say “We can’t complete your search right now” and keep the search terms. There’s little point in giving the keyword another polish. If you keep the previous list on screen, name it as the previous result. The new search hasn’t answered yet.

Returning an empty array whenever a query errors is a wonderfully convenient shortcut. The display can carry on and there’s one fewer state to draw. It has also put “Nothing matches” and “We didn’t get an answer” into the same sentence. The branch you saved turns into a few extra searches for the person at the screen.

Keep the meaning of an empty array. Invalid input gives the student something to fix. An unavailable service owes them an explanation for an incomplete search. A successful search can tell them that nothing matches. All three may leave the screen without a course card. They give the student different things to do.

## JSON you can read still needs a check

To handle the reply, check that the status matches the contract for success, then read and check the content. With the browser’s `fetch()`, an HTTP error can still give you a fulfilled `Response`. An error status alone won’t send every case straight to the exception handler. `Response.ok` tells you whether the status falls between `200` and `299`. Keep checking what success means for this API. [MDN on checking the response status](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch#checking_response_status)

Next, `response.json()` parses the response body as JSON. The syntax was readable if that succeeds. The value could still be an array, a string, a number or an object that has nothing to do with courses. It takes another check to see whether we have the `items`, `id` and `title` we agreed on. [MDN on the value returned by Response.json()](https://developer.mozilla.org/en-US/docs/Web/API/Response/json#return_value)

This API can use a small boundary check. A success result is an object, with `null` and arrays ruled out. `items` is an array. Each entry is also an object, excluding `null` and arrays, with non-empty strings for `id` and `title`. A missing `items` or `items: null` gives the page no basis for supplying an empty array and saying nothing matched. When a title turns into a number, report a reply that doesn’t match the contract. Silently dropping the card won’t explain it to the student.

A TypeScript result type makes the code’s expectations clearer. Writing `as SearchResult` around the value you just read adds none of those checks. The compiler removes type assertions. To know whether you validate received data, look for the checks in the code that actually runs. [TypeScript Handbook on type assertions](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#type-assertions)

That’s **runtime validation**. It answers whether the shape and field values are usable under this contract. A string title can still be wrong. Someone can put the course in the wrong category. The service might have forgotten the level filter. Access checks are another responsibility. The query, the response and the page’s account of what happened all need their own evidence.

Even the errors don’t always arrive in tidy JSON. The network can go away. A proxy can return something else. The error body itself can break the contract. If the page can’t make out the code, it still needs a way to say “This search didn’t get a usable result.” The exception handling and recovery can come later. Keep that distinction in place first.

## One timetable, two ways to count

A teaching assistant opened the old catalogue on Wednesday. On Friday she gets back to the office and the tab is still there. She tries the same search. Both Introduction to HTTP courses appear. The old page knows this catalogue arrives in one piece. It can count `items` and say “2 courses found”.

A colleague opens Friday’s new page and searches the same catalogue with the same conditions. The API is the same. It sends both entries in `items`. The new page expects `total` and supplies zero when it’s missing. Both cards are on the screen. Above them, with every letter beautifully in place, it says “0 courses found”. She puts the two pages side by side. The catalogue hasn’t moved. The new page is looking somewhere else for the count.

The original contract only promises all the matching `items` on success. While both pages use that contract, repair the new page by counting the same checked list. Supplying zero for a missing `total` turns a number the API never promised into a finding. The empty list from a completed search is evidence you can use to say zero.

If a later API sends one page at a time, `items` counts only that page. A total needs its own agreement. Which filters, whose access and what time does it reflect? Is it exact or estimated? If the student just wants to keep looking, the new contract might only need to send the agreed marker for the next page. Suppose there are five matches. The new entry returns two and a marker. That’s two on this page. The old entry continues to return all the matches for the current conditions, so it still needs five. While both pages are online, send the same search to each and check the old page’s 5 against the new page’s 2 on this page. There’s a **backward compatibility** check you can actually run.

Have the colleague remove the title from one entry. This API promises a complete, usable list for the conditions. With a title missing, mark the reply temporarily unusable and offer another try. Another product may have a contract for partial results. It can show the usable cards, explain that some can’t be shown right now and leave a record for whoever has to investigate. The student needs to know whether the list in front of them can stand for the whole catalogue.

Go back to the two Introduction to HTTP courses. Suppose the teacher renames the course with ID `c-17` to “Your First Look at HTTP”. Old links can still find it by ID. The other card still belongs to the other course. If a course has been taken down, the details page can say it’s unavailable. Use the title as the only key in an address and every corrected typo might leave a little souvenir in someone’s bookmarks. That difference is worth keeping when the API is still small. One field is something a person reads. The other tells the program it has found the same thing again. A type that calls both of them strings gets you halfway there.

## Take the contract back to the page

Back to the original search box. Table 13-1 puts the reply next to what the page can tell the reader.

| What came back | What the page can say and do |
| --- | --- |
| A successful search with courses | Show these matches and give the reader a way to open the details |
| A successful search with an empty list | Explain that nothing matches these conditions and let them change the search |
| A parameter outside the contract | Identify what needs correction and keep the parts the reader can still edit |
| A service failure or no usable reply | Say the search didn’t give a usable result and keep the conditions. The search hasn’t established whether any courses match. |
| A reply with a shape outside the contract | Explain that the result can’t be used for now. A valid empty list would have its own meaning. |

*Table 13-1. The search outcome determines what the page can say.*

Put that one line, “No courses found”, in front of both colleagues. Ask whether the service finished the search and handed over an empty list, or failed to turn in a result. Only one of those is a good reason to ask the student to have another go at the keyword.

For now we can send back all the matches. When Jo from the course office imports last term’s courses, they won’t fit on one screen. After lunch Lin will click Next and expect to pick up where he left off. The page has yet to find out whether there’s another course in the catalogue since he went to eat.

[Back to Once a Request Leaves, Who Signs for It?](./p3-request.md)
