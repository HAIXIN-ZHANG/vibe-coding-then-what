# How the Browser Builds a Page

Lin types “photography” in the search box. The heading is up, and the Search button is ready. He presses it. The same cards stay put, with the browser course still at the top. Lin has no great wish to take another class on browsers. He just wants to know whether the button noticed him.

In the last chapter we followed “You’re enrolled” all the way to the class list. This time we’ll stay with the page in front of us. Opening the course list, getting a Search button you can press, and seeing the results all happen on the same fictional course site. To see what held Lin up, it helps to start a little earlier.

Leave his click where it is for now. At the end we’ll change one JavaScript keyword and see whether it gives him a chance to do something while he waits.

## Three ways a search can keep you waiting

Wind back the search. At first there’s no heading. Then the heading arrives and Lin can type, but Search is grey. Finally the button lights up. He presses it and the page goes still again. “A bit slow” will do for all three, at least until someone asks us to fix it.

In the first wait, has the document arrived? Have the styles it needs arrived? Has the browser had a chance to draw anything? In the second we’ve left a clue of our own. We chose to keep that button disabled. In the third there’s somewhere for the click to go. We need to see whether its handler has had a turn, or whether it’s already started and is waiting for something else. A blank screenshot tells us very little about how long the server worked. A bright button can’t settle that last question either.

The initial HTML on this page includes the heading, a search field and a few course cards. An external stylesheet is linked in the head. JavaScript will handle search. The button is a `type="button"` and starts out disabled. The script enables it once it has successfully set up the search behaviour.

The grey button is how we chose to let Lin know when this particular search is ready. Other sites can arrange things differently. Here we can see the difference on one screen. The field can take his words while the button is still waiting.

## From incoming text to a document you can change

Go back to the missing heading. Even if the browser has received the start of the HTML, what it has is text. It still has to recognise a heading, a label, an input and a button, and work out how they fit together. Code 2-1 is a small piece of the page Lin is waiting for. It declares the elements. The search function comes separately.

```html
<h1>Find your next course</h1>
<label for="query">Course keywords</label>
<input id="query" type="search">
<button id="search" type="button" disabled>Search</button>
<section class="course-card">Browser fundamentals</section>
```

*Code 2-1. A piece of the initial course-list HTML, with Search disabled.*

The label belongs to the input because its `for` value matches the input’s `id`. The `disabled` attribute makes the button unavailable. The browser understands both before the search script has arrived. Those bits of the page already have jobs of their own.

After parsing there’s a heading node, an input node, a button node, and a place for each in the document. A program can find them, read them and change them. This representation is the [Document Object Model, or DOM](https://html.spec.whatwg.org/multipage/parsing.html#overview-of-the-parsing-model). To change a course title, for example, the program can replace the text in one of those nodes.

CSS supplies visual rules. How big is the heading? How wide is the card? How much space goes between the field and the button? The browser organises those rules into a representation usually called the **CSS Object Model**, or CSSOM. It can now match rules to the course card in the document.

JavaScript can attach behaviour to that document. Our script finds the button and registers a function to run when someone clicks it. That’s what adding an **event listener** means here. Once the search has results, the program can replace the course list.

HTML comes with behaviour of its own. A link can take you to another page. An input can usually accept text. A form can submit according to the rules of HTML. On this page the input can take a search term straight away, while the button stays disabled until the script sets up search. The controls don’t all have to come to life at once.

The HTML was what came in. The DOM is the document the browser built and the code can work with. The heading has a place in that document now. There’s still the small matter of how much room it needs and where to put it on the screen.

## What the browser can do while the files arrive

The browser can usually start parsing the HTML while the rest of it is still arriving. As it comes across references to stylesheets and scripts, it discovers more resources to fetch. An image at the bottom of the page can still be on its way while you’re reading the first line.

Some resources matter sooner than others. Consider the stylesheet in the head. It’s enabled, it applies to screens, and the browser needs its rules for the page’s first appearance. Until it has fetched and processed those rules, it may hold off displaying content. That’s one kind of **render-blocking** dependency.

HTML parsing can continue during that wait. A stylesheet meant only for print is a different proposition when you’re looking at a screen. Follow the rules the current display needs. [Rendering and the critical path](https://web.dev/learn/performance/understanding-the-critical-path#render-blocking_resources)

A script can change the very document the parser is building. Table 2-1 compares three arrangements for an **external classic script encountered by the parser in the initial HTML**.

| Script attributes | While the file is fetched | When the script runs |
| --- | --- | --- |
| Neither `async` nor `defer` | The parser waits for the fetch and execution. | Parsing continues after the script has run. |
| `defer` | Fetching can overlap parsing. | Execution follows parsing. Multiple scripts of this kind run in document order. |
| `async` | Fetching can overlap parsing. | It runs as soon as it’s ready, possibly interrupting parsing. Document order gives no guarantee of execution order. |

*Table 2-1. When the browser fetches and runs an external classic script in the initial HTML.*

It’s the *fetch* that can overlap parsing. The script still has to run on the page’s side. Module scripts and dynamically inserted scripts have rules of their own. On our page the search script needs to find the button. Has the parser reached it yet? What if the handler uses a function supplied by another script? Adding `async` everywhere could exchange a wait for a missing function. [The HTML script element](https://html.spec.whatwg.org/multipage/scripting.html#the-script-element)

Even while the parser waits, the browser may scan ahead for resource references and start fetching them. A stylesheet can also hold up a script that needs it, and a waiting script can in turn hold up parsing. Look at the dependencies on this page. Styles that apply to the display can delay the heading itself. A late or failed script can leave the heading and field in full view while Search stays grey.

Suppose the classic search script is in the head. We give it `async`, and on one visit it happens to run before the parser gets to the button. It looks for the button and finds nothing. When the button finally appears, all it knows is that it’s grey. It has no idea the script came looking for it. If the script tries to install the handler just once, arrange for the element to be there when it looks. There’ll be time to worry about how much work the search does once the search actually starts.

## How a heading finds its place

Suppose the styles we need are ready. The browser works out which rules apply to the heading and computes values such as font size and colour. That’s **style calculation**. It still needs to decide how wide and tall the heading is, where the first card starts and where the next one goes. That’s **layout**.

With the geometry worked out, it can draw the letters, backgrounds and borders. That part is **paint**. **Compositing** brings the visual pieces together for presentation. A course card needs both a place on the screen and something to show there.

### How the heading reaches the screen

Figure 2-1 follows the heading from the document to the screen. Look at the line in front of you. There’s the question of which words it contains, and the question of how much room they have.

![HTML becomes the DOM and CSS supplies style rules. They come together in the calculation of applicable styles. The browser then works out the geometry, paints the visual content, and composites and presents the frame.](./figures/title-to-screen-en.svg)

*Figure 2-1. The browser works out the heading’s style, size and position, then paints the content, combines the pieces and presents the result.*

Read the arrows as dependencies. They leave thread assignments open. A DOM node doesn’t necessarily have a layout box of its own. The heading starts as content and relationships in the document. The applicable style helps the browser give it a size and a place, then draw and present it.

Change just the text colour on a card and the words can stay the same size and in the same place. The browser may skip a new layout. Narrow the card until a long title wraps and the card may grow taller. The next card may have to move down. The two changes ask for different [visual updates](https://web.dev/articles/rendering-performance#the_pixel_pipeline).

Lin can see the second case by moving to a narrower screen. The course title hasn’t changed and there’s no need to send the request again. The narrower space gives the browser a new arrangement to work out. Or leave Search where it is and change its text from grey to black. Lin still has to wait for the display to update before he can see that it’s lit up.

“How much does it cost to change one property?” depends on what changes. Colour, geometry and other conditions have different effects, and the affected area matters too. Some changes to the DOM will get by with much less work than laying out and repainting the whole page.

Keep two moments in mind for the status line by the Search button. At one, the program can read the new words in the document. At another, Lin gets to see them. In a minute we’ll lose “Searching” somewhere between the two.

## The button is there. Who gets the click?

Back at the search box, the script has found the button, attached the handler and enabled it. Our search now has the pieces we said it needed.

If the fetch fails or the script throws an error before it gets that far, a perfectly legible heading can sit above a permanently disabled button. Start with the conditions for setting it up and any errors there. The search API may never have received a call.

Now the button lights up. When Lin presses it, the page happens to be doing something else synchronously. The handler has to wait until that piece of code is done. It runs on the **main thread**, which also has work to do for style and layout. A stretch of synchronous calculation can keep everything else that needs the same thread waiting. [Tasks and the main thread](https://web.dev/articles/optimize-long-tasks#main-thread)

Lin can try scrolling. On some pages the compositor can keep content already on screen moving, even while the main thread is busy. So a smooth scroll doesn’t prove the main thread is free. A disabled Search button sent us to the setup. With the handler installed, the next thing to find is when it actually gets to run.

## What’s waiting while a search is running?

Search gets a turn at last. Start with a version that asks the service for the matches. The browser sends “photography”. While the reply is outstanding, the function can pause and leave the main thread available for other work. When the course data arrives, it can come back and update the list. Read Figure 2-2 from left to right. The rows follow the request, the code and the screen. Read them as three views of the same search. The diagram leaves open which work runs on which thread.

![Three rows read from left to right. The request goes out, waits, and gets a response. The function pauses while the main thread can do other work. It later handles the result and changes the DOM. The old frame stays on screen during the wait, and the screen updates when the browser can present the new frame.](./figures/resource-execution-screen-en.svg)

*Figure 2-2. One way an asynchronous search can unfold. The horizontal positions show the order of events, with no time scale.*

The pause can still look like a blank stretch to Lin. The main thread is free to take other work while the request waits. Once the data arrives, the function still has to get a turn. Give it a long computation when it comes back and Lin will have more waiting to do. Once the response has arrived, we can rule out that particular wait for data. Look at the other two rows to see what the browser has done with it.

Change one condition. The courses are already in the browser. There’s no request to the service this time. On the click, the page writes “Searching” and then filters a large list synchronously. Code 2-2 follows that one click.

```text
On a search click:
  Change the status text to “Searching”
  Run a lengthy synchronous filter
  Write the matches into the list
  Change the status text to “Search complete”
```

*Code 2-2. In this synchronous search, a calculation sits between two changes to the status text.*

Lin never sees “Searching”. The program really did write it. If there’s no opportunity to present a frame between the two writes, the browser can update the display only after the filter finishes. By then the same node says “Search complete”. Figure 2-3 keeps the changes to the document on the left and the frames Lin can see on the right.

![The DOM is on the left and the visible frames on the right. The code writes “Searching” in the DOM, runs the synchronous filter, writes the results and changes the status to “Search complete”. With no opportunity to present a new frame between the two writes, the old screen stays visible. When processing ends and presentation is possible, the screen shows “Search complete”.](./figures/search-feedback-without-a-frame-en.svg)

*Figure 2-3. The search writes “Searching” and replaces it before the next display update. Lin sees “Search complete”.*

Browsers schedule units of work called **tasks**. Handling a click can run as one task, even if the handler calls half a dozen functions before it returns. Each call doesn’t buy the browser another frame. The **event loop** helps decide what gets a turn. Tasks come from different sources, so a single queue won’t predict every event on the page. In this search, the synchronous work holds the main thread. The update needs an opportunity of its own.

Try slipping `await Promise.resolve()` between the two writes. The Promise has already fulfilled. The continuation runs as a **microtask**. At a microtask checkpoint the browser keeps running pending microtasks, and this code can carry on before there’s an opportunity to show a new frame. Awaiting a result gives the function a point at which to continue. It doesn’t promise a frame in between. To see when a frame can appear, look at the separate roles of tasks, microtask checkpoints and rendering. [Event loop processing model](https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model)

## Let someone else do the filtering

Lin still wants to change his keywords or open the course card beside the search box while he waits. In this version the filter is what’s taking up the page’s time. Could it hand the list over and get on with something else? Try a **Web Worker**. The page sends it the courses and the keywords. It computes the matches in its own execution environment and sends them back. The page has a chance to handle other input. It still has to receive the message and change its own DOM. The worker can calculate the list without being able to put it on Lin’s screen itself. [Using Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers#web_workers_api)

Before we say it made search faster, try two questions. Can Lin keep typing while the filter runs? Does the list actually appear sooner? Starting a worker, moving data back and forth and updating the list all take time. A small list may cost less to filter than to hand off. Now try something Lin might really do. Search for “photography”, then search for “night photography” before the first results appear. The page has to recognise which results belong to which search, so a late answer can’t put the old list back. The worker took the calculation. The page still has to decide what belongs on screen.

If Lin is still waiting, find which part is holding him up. The filter might be finished while the page is busy building every course card in one go. Try drawing just the page of results he can use to decide what to do next and see when the status by the button becomes visible. The worker can take a calculation away. The page still chooses how much to draw when the results come home.

## Where would you look next?

We’ve walked through Lin’s three waits. Table 2-2 starts with what he can see and gives us a place to look for the next piece of evidence.

| What you can see | What might explain it | Evidence to look for |
| --- | --- | --- |
| The heading hasn’t appeared. | The HTML or a resource needed for display may still be on its way. Execution or rendering work may also be waiting. | Check resource status, request order and dependencies in Network. Compare with a Performance recording of the load if needed. |
| The heading is visible. Search is disabled. | The script may be late, may have failed, or may still be waiting for a condition it needs during setup. | Check the script request, Console errors, and the conditions for installing the handler and enabling the button. |
| Search is enabled. Handling the click or showing feedback takes time. | The main thread may be occupied. The handler may already have started and be waiting for something else. | Compare input and the start of handling, main-thread activity, related requests and changes in feedback. |

*Table 2-2. Three waits you can see, and where to look for evidence of each.*

A script can be slow to arrive and do too much work when it gets there. A different site might disable Search for a business reason. Each row gives us a next observation to make.

Open **Network** in Chrome DevTools. Is the search script still coming in? Has the request for the matching courses gone out? The [Timing breakdown](https://developer.chrome.com/docs/devtools/network/reference#timing-explanation) helps here. Waiting for the first byte includes a network round trip and the time the server takes to prepare the response. Treat it as time spent on both sides of the connection. Even reading the response body can take longer when the browser is busy elsewhere.

If the script is in and the button is enabled, [record the interaction in **Performance**](https://developer.chrome.com/docs/devtools/performance/overview#capture_and_analyze_a_performance_report). Line up the input, main-thread activity and visual updates. Did a job ahead of the click handler keep it waiting? Or did the handler get started and then wait for the request? Bring in any Console errors and the actual condition for enabling the button as you narrow it down.

Say Search is still grey and you’ve already found its script in Network. Look for an exception in Console, then find the line that was supposed to enable the button. On another run the button works, but the request starts late in the recording. Look between the click and the moment the request goes out. The handler may have waited for the main thread or done work before it sent anything. Then use the request’s own timing to see how long the next part took. Put those stretches together and “Nothing happened when I pressed it” starts to tell you where to look.

The field is visible, and the script request returned `200`. Does that prove search works?

It tells you the request returned successfully. The script might still be running or have failed before installing the listener. Even with the listener in place, another job can delay handling. Check when the button becomes ready, then actually try the search and see what arrives. The visible page, the received resource, the executed code and the working search each give you a different observation.

You may also see `DOMContentLoaded`. At that point HTML parsing has finished and the relevant deferred scripts have run. Images and `async` scripts can still be on their way. A stylesheet can affect the event’s timing indirectly when a script has to wait for it. It’s a useful clue to how far the load has got. The browser has no idea that a working course search happens to be the entire reason Lin opened the page. [DOMContentLoaded](https://developer.mozilla.org/en-US/docs/Web/API/Document/DOMContentLoaded_event)

## AI says to add async

Give AI the pause in Figure 2-3. Suppose its suggestion is to make the filter `async`. Code 2-3 takes just that part of the change. Both versions use the same data and run the same synchronous calculation. The caller is still on the page.

```js
function filterBefore(courses, term) {
  return filterSynchronously(courses, term);
}

async function filterAfter(courses, term) {
  return filterSynchronously(courses, term);
}
```

*Code 2-3. The same synchronous filter, with async added to the declaration. The filter itself and the caller are omitted.*

Take a guess before pressing Search. Can Lin type while that calculation is running now? The revised function returns a Promise, and its body still runs the synchronous filter immediately. Even if the caller writes `await filterAfter(courses, term)`, it first has to call the function. The expensive work still happens on the page’s main thread. The [MDN guide to async functions](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function#description) describes the synchronous execution before the first `await`. A Promise tells the caller how to receive the result. A worker gives the filter somewhere else to run.

For a fair comparison, let the click handlers use the same `await` call in both versions. The original runs the filter and returns its result synchronously. The revised function does the same work before returning its Promise. That leaves us with one change, the function declaration. Keep the HTML’s `<script async>` setting as it was. That controls when the file is fetched and run, so changing it as well would give us a second explanation for anything we see.

You can check this in Chrome DevTools **Performance**. Use the same course data and keywords in both versions, and change just that one thing. Start recording, press Search once and stop after the results appear. Open the **Main** track, find the click and see where the filtering runs before and after the change. To check whether the status ever appeared, record with **Screenshots** enabled and read those alongside **Frames**. A sample can miss a brief frame. One missing screenshot on its own can’t settle whether the browser managed to present anything between the two writes. If the same filtering work takes up Main in both versions, the new keyword hasn’t moved that part of Lin’s wait. If you try the worker version, check how much time the list update still takes after the calculation has left Main. The [Chrome Performance reference](https://developer.chrome.com/docs/devtools/performance/reference#main) shows how to follow a click into the main-thread work.

The list finally changes and Lin can choose his photography course. In the [next chapter](./p1-course-boundaries.md), the teacher wants to send out a handout before class. Once she closes her laptop, who’s still there to do the work?

[Back to What Is This Page Connected To?](./01-a-page-and-a-system.md)
