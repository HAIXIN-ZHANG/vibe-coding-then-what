# We Changed the Enrolment Button’s Colour. Why Did the Link Change Too?

The second school has agreed to use the course site. Along with its crest comes a small request. “Could the Confirm enrolment button use our purple?”

Suppose the two pages now behave as we agreed in the previous chapter. Students can use “View course” on the list to check the time. On the details page, “Confirm enrolment” is the action that submits. This time you can leave the labels alone. Find the line in the stylesheet with the blue, change it to the purple from the crest, then open the details page. White on purple. Rather smart.

Back on the list, “View course” has gone purple too. So has the border around a filter marked “Selected”. Even the filter has changed into its new school uniform.

## Follow the blue back to its source

Why did three things change together? Take a smaller version of the fictional site’s stylesheet. Each school has its own course area and the example here is for a light page. Three places are taking the same blue from that area. The selected filter already has a border. Code 7-1 is what we started with.

```css
.school { --blue-700: #17468c; }
.enrol { background-color: var(--blue-700); }
.course-link { color: var(--blue-700); }
.filter-selected { border-color: var(--blue-700); }
```

*Code 7-1. Three parts of the page use the same base colour.*

This is one use of CSS custom properties. `--blue-700` gives a particular colour value a name. The `var(...)` notation lets each of those places look up the value by name. The button uses it for its background, the link for its text and the filter for its border. Change the value to purple inside the second school’s course area, and all three pick up purple. Check only the button and it’s easy to think you’ve changed precisely what they asked for. These custom properties are inherited by the elements inside each course area. First see which school’s outer element supplies the value, then see which name the component reads. [W3C on CSS custom properties](https://www.w3.org/TR/css-variables-1/#defining-variables)

Ask what made them all blue in the first place. The first school uses blue to bring out the main action. “View course” follows the site’s link colour and has its own underline. The blue border sits alongside “Selected” so people can find the filter they chose. The colours happen to agree. The three choices each have a reason of their own. The second school wants to change one of those choices. The person who sent the crest was probably expecting to leave the filters alone.

## Give each use a name too

Keep the blue where it is and add purple as another colour we can draw on. Then give the button, link and selected border names that say what each one needs the colour for. Both schools share those rules. In Code 7-2 the second school adds only the line that makes it different.

```css
.school {
  --blue-700: #17468c;
  --purple-700: #60328f;
  --action-fill: var(--blue-700);
  --link-text: var(--blue-700);
  --selected-border: var(--blue-700);
}

.school.second { --action-fill: var(--purple-700); }

.enrol, .save-profile {
  background-color: var(--action-fill);
  color: white;
}
.course-link { color: var(--link-text); text-decoration: underline; }
.filter-selected { border: 2px solid var(--selected-border); }
```

*Code 7-2. Colours now have named uses. School B’s main actions both turn purple.*

Use this in place of the first snippet. The second school’s outer element has both `school` and `second` as classes. Its buttons, links and filters sit inside it. Trace “Confirm enrolment” back with your finger to `--action-fill`, the background for main actions, then to purple. Follow the link and you’ll go by `--link-text` back to the original blue. The filter has its own route too. Ask someone to change the shared `--blue-700` for both schools, leaving those three names for uses alone. At the first school, all three places change. At the second school, the link and selected border change, and its main actions still get purple. You could look at that purple button all afternoon and never see what happened to the link. Put the shared blue back after the check. Next time someone wants to change the link text, start at `--link-text` and spare yourself a search for every patch of blue.

Designers often call reusable, named values like these **design tokens**. The blue and purple are base colours you can choose from. Here, `700` is simply where the colour sits in that palette. At the level of “main action background”, the name tells us what the value is for. That’s a **semantic token**. One theme can make it blue and another can make it purple. Both schools can keep using the same button component.

## Leave the same card with both schools overnight

A colour agreement is easy to lose at handover. The designer sends over School B’s mock-up. Someone samples the purple from the screenshot and puts it straight into the background of “Confirm enrolment”. That card still looks right the next morning. Move to the profile form in the same area and there’s another main action. Should it turn purple as well? Now go back to School A. If the two schools are previewing in separate windows, which one did you just change?

Leave the project-wide search for matching hex values for later. Copy School A’s page with the same content and change only the school marker on the outside. Look at the button first, then the link, then the border around the selected filter. If the button goes purple and the underlined link and border keep serving their original purposes, you’ve got something you can ask the school about one piece at a time. If the border turns purple too, the edit may have landed on a base colour that all three still share. Change only which theme applies in this little check. That gives you a way to see what moved with it.

Imagine the page in greyscale. An underlined link is still recognisable if the colour grows fainter. A button with a readable action and a clear focus indicator remains usable without asking the student to know School B’s favourite colour. Suppose a field indicates an error solely by changing its border from blue to purple. The school may think it’s looking at new school colours. A student could think they’ve got the whole form wrong. Leave a readable explanation by the error. Let the theme take care of how it looks.

## There’s another purple button

Look back at the stylesheet. There’s a `.save-profile` in there too. Say a student changes their email address. At the bottom of the page there’s a “Save profile” button, also a main action. With the stylesheet as it stands, what colour is it at School B?

Purple too. To find out whether that’s right, show both buttons to whoever asked for the change. If the school wants its main actions to follow the crest, the two buttons can use the same name. If someone says, “Leave Save profile blue. We only want the school colour on enrolment,” keep blue for main actions and give the enrolment button its own background token. Normally it will use the main action colour. School B alone will point that enrolment token to purple. Save profile keeps the original value. The extra name earns its place when the two things need to change separately. If they always change together, it just gives the next person another stop on the way back to a colour.

Suppose the school looks at both and writes back. “Only change enrolment. Keep Save profile as it is.” Keep those words with the change. To check the result, open School B’s enrolment page. “Confirm enrolment” should be white on purple. Then go and change your email address. If “Save profile” is purple too, send the change back, however faithfully it matches the crest. The previous snippet shares the main action colour, and this is where you’ll catch it. If the school had asked for both buttons to change, that purple Save profile would be right. In either case, School A still gets white text on blue for both buttons.

Follow the “enrolment only” reply. Remove School B’s override for `--action-fill`, leave the other styles as they are and add the three lines in Code 7-3.

```css
.school { --enrol-fill: var(--action-fill); }
.school.second { --enrol-fill: var(--purple-700); }
.enrol { background-color: var(--enrol-fill); }
```

*Code 7-3. Only School B’s enrolment button gets a purple background.*

Go back to the email form and “Save profile” is still blue. There are two places the handsome enrolment page can easily hide from view. On both schools’ white course lists, the links are underlined blue text and the selected filter keeps its blue border and “Selected” label. If there’s also a “Cancel enrolment” action, give it its own warning colour and make clear what it will cancel. A glance at the words should give the student time to move their finger.

A colour has company on a page. Using the opaque colours in the code, white on `#17468c` gives about 9.17:1 and white on `#60328f` about 8.94:1. Both clear the WCAG AA minimum of 4.5:1 for ordinary text. If there’s transparency, a different background or a different state, check the actual combination separately. [WCAG 2.2 §1.4.3 on minimum contrast](https://www.w3.org/TR/WCAG22/#contrast-minimum)

Beside ordinary text, does the link still have its underline? Even after checking the background values for both buttons, take a look at those two things yourself. We’ve considered a few states on a light page here. A dark background, hovering the pointer or moving focus with the keyboard each gives you something else to check.

Put the two schools side by side and check Table 7-1 against the reply asking to change enrolment only. If they later want both main actions in purple, the Save profile expectation in the second row changes. There’s still no request to change links or selected filters.

| Theme | Confirm enrolment / Save profile | Course link / Selected filter border |
| --- | --- | --- |
| School A | Blue / blue | Blue text with an underline / blue border with “Selected” |
| School B | Purple / blue | Blue text with an underline / blue border with “Selected” |

*Table 7-1. Check the two light themes for the request to change enrolment only.*

Next time you find two identical patches of blue, leave the colour picker alone for a minute. Imagine the day the second school turned up. “If I change this one, should that one change with it?” If the answer is “We’d better ask”, you know which two screens to take with you.

[Back to Can I Still Check the Time After Pressing Enrol?](./05-enrolment-controls.md)
