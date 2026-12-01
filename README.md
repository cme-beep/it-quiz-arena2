# IT Quiz Arena

A relaxed quiz website for IT students, built with HTML, CSS and JavaScript.

## Features
- Student login with name and ID number
- Quiz summary with a review of every answer
- Admin dashboard: student records, search, CSV export
- Quiz manager: add, edit and delete topics and questions
- Lemon yellow, cobalt blue and hot pink theme
- Dark mode
- Soft background jazz with volume control (generated in code, no audio files)

## Run it
Use the Live Server extension in VS Code.

## Limits (no server)
- Results are saved only in the browser where the quiz was taken.
- To collect results, students use "Download my results" and send the file
  to the admin, who uses "Import student results". Files can be edited,
  so do not use this for graded exams.
- The admin login only stops casual users. It is not real security.
- Never upload student result files to GitHub.

## Publish quiz changes
In Quiz manager, download `questions.js`, replace the old file, commit and push.
