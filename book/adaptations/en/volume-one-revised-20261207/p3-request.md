# Once a Request Leaves, Who Signs for It?

Press Search and another line appears in the browser’s Network panel. You put your finger at the right-hand end, where it says how long you waited. Your friend who works on the backend happens to be beside you. He hasn’t opened a log yet and already looks as if someone’s called on him to answer a question.

Lin has the course page open. Suppose search goes to another service and the browser has no connection it can reuse. This click may first need a DNS lookup for the search service’s hostname. The result might already be cached. Then the browser establishes a connection. With HTTPS it negotiates encryption and checks the service’s certificate. The search can go out once the connection is ready. A second search might reuse the connection and skip those steps. That whole stretch in the Network panel will be rather a lot to put on your friend’s timesheet.

## A delivery to the front door and a delivery to the classroom

A request can arrive at a proxy or load balancer. The front door uses rules such as the hostname and path to choose the application. The application reads the search terms, looks up courses, puts the reply together and sends it back to the browser through that front door. Each step can leave its own evidence. A DNS failure usually leaves the application with very little to say about this visitor. If the front door can’t find a healthy upstream, it may send the error itself. “Received” in the application log gets us as far as that application.

The browser may report a timeout and the application may record that the search finished shortly afterwards. Both can be true. Put the start and end times beside the same request ID to see where the time went. With only the browser’s side, you can say the result failed to arrive within the time it was prepared to wait. Rest the pointer on that number as long as you like. It won’t go into the server room and ask.

For an ordinary search, the student can ask once and the service can reply once. Handout conversion takes longer. The page could check every so often with a job number. It’s simple and it’ll get a few “Still working” replies along the way. If the same page needs continuing updates, **server-sent events** (SSE) can send them to the browser over one connection. If both sides need to send frequent messages independently, consider a WebSocket. The outside conversion service isn’t sitting with our website open. It can send a notification to our service when it finishes. That’s the route a webhook takes. Start with who has news and who can contact whom. Then count the cost of keeping a connection, reconnecting and catching up. [MDN on server-sent events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events)

## Three receipts that look the same

Follow one search on paper with our fictional course site. Lin types “photography”. The gateway and application both record request R41. The directory finds two courses. The reply reaches the browser and it draws two cards. Before putting a green tick on the whole route, take a look at the three colleagues holding receipts. All three say R41.

The gateway colleague says, “R41 came in. I chose an application to handle it.” That can be perfectly true even if the application later fails to read the directory. The directory colleague says, “I found two records for R41.” That can’t vouch for the words on the cards that reach Lin. Last comes the browser colleague. “The page got a reply.” Next check whether it held the course data we agreed to send. Put `title` from the reply beside `name` in the card and you can see where the course names went missing. All three receipts are present. Lin is left choosing between two cards with no names on them.

Wind back to before R41 came back. Lin remembers he only wants weekend classes and searches again. R41 is slow. R42, with the new filter, comes back first. The page updates for the latest search and leaves R42’s results in place when R41 finally arrives. The teacher says someone did find two courses at half past ten. How do we know those belong to the search Lin’s waiting for now? “Keyword is photography” and an approximate time will only get you so far. Give each request its own **request ID** and pass it along at the agreed boundaries. R41 also works as a **correlation ID** for these three records. For distributed tracing you can pass trace context in a `traceparent` header. R41 is a short reference people can look up. The tracing identifiers have a format of their own. [W3C Trace Context](https://www.w3.org/TR/trace-context/)

When Lin reports an error, ask for the short reference on the page and look up the handling in the records you’re authorised to see. The number should leave his email address out of it. Having the number gives nobody the right to open his enrolment.

Sometimes one place simply has no record. The gateway saw a request and you can’t find it in the application logs. Start with the environment and the time window. Were the logs sampled or delayed? Was the request routed to another group of instances? You can spend the morning certain the application never got it and remember in the afternoon that you looked at only one machine. Add one instance and the whole explanation falls over. Take away one inexpensive habit. Write down what you found and where you found it. The sentence can tell people how far the evidence goes.

Next time you ask who received something, lay the three slips down separately.

| Who left the receipt | What it establishes | What to check next |
| --- | --- | --- |
| Gateway | R41 reached the front door and an upstream was selected | Whether that application received it and finished the work |
| Directory service | R41 found two records | Whether the reply reached the browser |
| Browser | This page got a reply | Whether the fields match the contract and the names appeared on screen |

*Table 12-1. How far each receipt takes us.*

Lin’s request has found someone to answer it. The Network panel still can’t settle one question. If `items` comes back with just a pair of square brackets, should Lin try another word or wait for the school to fix its service?

[Back to The Course Description Is Here. What’s My Enrolments Waiting For?](./p2-first-screen.md)
