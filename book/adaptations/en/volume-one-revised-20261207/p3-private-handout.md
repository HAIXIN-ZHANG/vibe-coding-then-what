# Both Schools Have a Handout Called Lesson One

Ms Wang says she’s lost her handout. Jo has just written “Lesson One” on a sticky note when another email comes in. It’s also signed Ms Wang, and the handout is also called Lesson One. Jo nearly clears both emails with the same reply. Then she looks again. One Ms Wang teaches photography at School A. The other is at School B.

Both schools are fictional and use the same course application. Jo asks each teacher to look again from the page for the class she teaches. At School A, Ms Wang recognises the camera strap on page one. She’s shown the class how to do it herself. At School B, page one has a nine-square grid. Lay the two handouts open and they’re much easier to tell apart.

School A’s Ms Wang is filling in for the week. She downloaded a copy from the course page to take to class. Next week the usual teacher comes back and the office hands the class back to him. Ms Wang will still be able to sign in to School A’s application. Is opening the handout on her tablet the same thing as going back to the course page to download it again?

## Find out which course it belongs to first

Jo asks the teachers to include their school and class in their replies. That lets her tell the emails apart. The application needs those distinctions as well. It has to make them without taking the person’s word for it. Sign-in establishes which account is present. On opening a course, the service still checks which school and course that account is allowed to see. A request for the handout uses the course’s material record to find the original. Lesson One is the name people recognise. Rename one book and its record stays put. Name two books alike and each still belongs to its own course.

This application lets staff and students see their school’s course descriptions. Before Lin enrols in photography, he can see its start time on School A’s timetable. Once his enrolment is active, the material link for that same course gets him the handout with the camera strap. School B’s Ms Wang uses her own timetable and gets the one with the nine-square grid. When both replies come in, Jo can match the strap and the grid to their classes. Two replies saying “I could download it” would leave her asking which book arrived.

School is one access boundary when several organisations share an application. That’s one of the checks in **multi-tenancy**. People at the same school can still have different roles. Here the current teacher and enrolled students can download the original. Other staff and students at the same school can still see the course description. Search lists only what the current reader is allowed to see. That applies to the titles and summaries of private handouts too. At download time, check the current school, course and eligibility to download again. This is **object-level authorisation**. Does this signed-in person have access to this handout? The course can still be on the timetable after the teaching assignment has changed. [OWASP on checking authorisation for each request](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html#validate-the-permissions-on-every-request)

One application can keep the two jobs clear. The course module checks the current teaching assignment and enrolments to decide whether to allow the request. The materials module uses the authorised course and material records to find the original. Where the file is stored belongs to the storage system. Move the handouts next time and the office can leave its teaching roster where it is.

## The question for the course office

On the day of the handover, School A’s Ms Wang signs in as usual. Saturday photography is still on the timetable. She goes to the material page and uses the normal download action. The page says, “This handout can’t be downloaded from your account right now. Please check with the course office.” They’ve just ended her assignment to the class. The returning teacher uses his own entry and page one still has the camera strap. Lin is still enrolled and gets that same strap through the student route. The person at the door has a different permission now. The book is still on the shelf.

Ms Wang remembers yesterday’s copy. She opens Files on the tablet and turns to page one. There’s no internet in the room yet. The strap is holding up nicely. Yesterday’s download saved the original to her tablet. The application can decide who gets a copy from the course page today. The file already on her tablet is outside the page’s reach. To check the permission since the handover, ask what happens when she requests the handout from the course page today. The page she still has on her tablet tells us she got a copy yesterday.

Figure 15-1 puts the two handouts next to the three outcomes for School A’s Ms Wang after the handover.

> **Figure 15-1, text version.** Each school has a Lesson One. School A’s first page shows a camera strap. School B’s shows a nine-square grid. After the handover, the teacher at School A can still see Saturday Photography on the timetable. The course page refuses a fresh download and tells her to check with the office. Her copy in Files still opens offline.

Jo leaves three checks for the person taking over. Sign in as Ms Wang and look at the timetable. Try downloading again through the course page. Then take the tablet offline and open the file that’s already there. You should see the course, be refused a fresh download and still be able to read the saved copy. If all you ask is “Can she open it?”, any of those three answers can sound quite sensible.

The handout emails have been answered. A student now asks whether they have to download the whole thing just to see two pages on a phone before class. The course page knows who’s allowed to read. Someone still has to make the preview. When the converter says it’s finished, Jo will have to go to the same door the students use and see whether there are really two pages on the other side.

[Back to Why Is That Course on the Second Page Too?](./p3-turn-page.md)
