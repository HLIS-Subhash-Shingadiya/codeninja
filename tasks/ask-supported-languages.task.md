---
type: task
name: ask-supported-languages
---

Ask the user exactly this question:

"Which languages should this service support?"

Show guidance:
"Enter language codes separated by commas. A separate language file will
be created for each one under languages/. The first language in the list
will be used as the default fallback."

Example input: en
Example input: en, ar
Example input: en, ar, fr, de

Wait for user input.

Parse input:
- Split by comma
- Trim whitespace from each code
- Convert to lowercase
- Remove duplicates

Validate:
- Must have at least one language
- Each code should be 2-5 characters (ISO 639-1 or locale codes)
- If user enters something like "english" → inform them to use
  the language code format (e.g. "en") and ask again

Store result in: `context.current_init.supported_languages`
as an array: ["en", "ar", "fr"]

Inform user:
"Default language will be: [first_in_list]
Language files to be created: [en.js, ar.js, ...]"

Do not ask any other question in this task.