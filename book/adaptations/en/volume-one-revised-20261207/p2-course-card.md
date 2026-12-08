# The Title’s Half a Line Longer. Where’s the Button?

In the design mock-up, the course is called “Photography”. One word, a picture of a mountain and plenty of room below. You could almost see yourself signing up. Then the teacher sends the real title, “Take Your Old Phone to the Beach: Weekend Photography for Beginners, Even on a Cloudy Day”. There’s no photo. Put that course into the same card and see how much of the design’s composure was down to one short word.

We’re still on our fictional course site. Lin wants to photograph the coast and has two courses to choose from. The first version of the search only gives the list a course ID and a title. The title lets him recognise the course. The ID takes him to the right details. To see what time it starts, he needs the session information on that next page. For now the list can say “View course”. The teacher sent no photo, and search has no field for one. Take the sample mountain away.

## Where did the width go?

Try the design in a narrow card. Give it an outer width of 320 CSS pixels and leave borders out of the calculation. With 16 pixels of padding on each side, there are 288 left for the content. Keep the image and text side by side, give the image 96 pixels and leave a gap of 16, and the text gets 176. The card can fill a whole column and the title and link still have to share those 176 pixels. Writing “100%” on the outside of the card won’t get that space back from the picture.

On a wide screen, a grid can arrange the cards and Flexbox can put the image beside the text inside each one. The grid gives the card its share of the width. Inside the card the text area still has to fit. Try putting a long course code in the title, with no convenient place for a line break. If the text area hangs on to its minimum content width, it can push past the edge of the card. Set `min-width: 0` on that flex item and the box is allowed to shrink. The code can still stick out. If the heading allows wrapping, give it `overflow-wrap: anywhere` so it can break the long string. First change only the text area’s minimum width and check that the box fits. Then let the heading wrap the code and see whether you can read it all. Even after both changes, the side-by-side layout still has 176 pixels for text. [W3C on the automatic minimum size of a flex item](https://www.w3.org/TR/css-flexbox-1/#min-size-auto) · [W3C on wrapping overflow](https://www.w3.org/TR/css-text-3/#overflow-wrap-property)

You could also make this level of the list text-only. Take away the sample image and its gap, and the title and link get all 288 pixels back. If the API eventually supplies a photo that helps people tell one course from another, there’s room for a variant with an image. Reserve the space for it so the link Lin is reaching for doesn’t move down when it loads. The same sample mountain on every card won’t help him choose. If you keep a picture that’s purely decorative, give the `<img>` an empty alternative, `alt=""`. Give every one the description “Mountain scenery” and a screen reader can announce it on every card. By the seventh mountain, the course at the beach may already have gone by.

## The part of the title that lets you choose

Put two more cards on the paper. One course is “Weekend Photography for Beginners: Shooting at the Beach”. The other is “Weekend Photography for Beginners: Indoor Still Life”. Give each its own ID. Now make the cards narrow enough for a single-line ellipsis to swallow everything after the colon. Lin is looking for the beach and has two cards that say “Weekend Photography for Beginners…”. He tries the second one. Indoor still life. He goes back and the list is no easier to read. The API sent the right courses. The page left him just short of the words he needed.

Let the full title wrap and put the link after it. Give the card room for another line. With two short titles, a fixed height makes the buttons line up neatly. When the third line of a long title lands on top of the button you’ve pinned in place, somebody has to pay for the neatness. Let the row grow with its contents. A short card may have a little more space below it and the next row may move down. Lin can tell which class goes to the beach without opening both doors to have a look.

Make the text a little bigger and go through just the list. If the beach course is still the first card, its link should get focus first. If you change the visual order, check that the reading and focus order still make sense. Each card in this example has one way to open the course. From the search field, Lin can use the keyboard to get to the link, see where the focus has landed and press Enter. He should arrive at the beach course. Try the second link and you should find indoor still life. A screen reader should be able to tell the two links apart as well. You can make the title itself a link, or keep the short visible “View course” label and include the title in its accessible name. If the entire card already links to the same place, another control can leave Lin stopping twice for one course.

## Once there’s room on the card

Bring back the long title the teacher actually sent. Set the browser viewport to 320 CSS pixels and try the list again. We’re measuring the viewport now. The 320 pixels in the earlier calculation were the outer width of the card. Lin should be able to read down the list, tell the courses apart and open them without scrolling sideways. The page rearranging itself to fit the available space is called reflow. This is a check for the course list. The whole page still needs to be checked against the criterion. [WCAG 2.2 §1.4.10 on reflow](https://www.w3.org/TR/WCAG22/#reflow)

Keep Table 4-1 beside the course cards. When the teacher sends you the third sort of title you hadn’t thought of, try it before adjusting the corners.

| What to put in the list | Follow Lin’s route |
| --- | --- |
| Two long titles that start the same way, one about the beach and one about still life | Scroll down to read what distinguishes them. Tab from the search box to both links in order and press Enter on each to check it opens the right course |
| A long course code with no spaces | The text box fits inside the card and you can read the whole code |
| A card with no photo, or the course photo added later | Choose a course without a photo. When there is one, the link Lin is reaching for stays put as it loads |

*Table 4-1. Try the route with three kinds of content that can turn up in a real list.*

If the card lifts a little on hover, turn the motion off and check that the title and focus are still clear. You can spend another afternoon on how it looks. You can check which course Lin opens right now.

The real title finally fits and “View course” is still there. The school has another request. Could we save a click and let people enrol right on the card?

[Back to Does One More Handout Mean More Servers?](./p1-course-boundaries.md)
