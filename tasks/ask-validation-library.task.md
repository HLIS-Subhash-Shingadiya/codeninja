---
type: task
name: ask-validation-library
---

Ask the user exactly this question:

"Which validation library would you like to use for this page?"

Present options:
1. Yup — schema-based validation, works well with React (recommended)
2. Parsley — jQuery-based, good for legacy HTML forms
3. React Hook Form — built-in validation with minimal re-renders
4. Validator.js — lightweight utility functions, no form binding
5. Custom — I'll write plain validation functions (no library)

Wait for user selection.

Store result in: `context.current_action.validation_library`
- Option 1 → "yup"
- Option 2 → "parsley"
- Option 3 → "react-hook-form"
- Option 4 → "validatorjs"
- Option 5 → "custom"

Show confirmation based on selection:
- yup → "Yup will be added to package.json. Validation schema will be
  built alongside the form."
- parsley → "Parsley will be loaded via CDN or installed as a package.
  Fields will receive data-parsley-* attributes."
- react-hook-form → "React Hook Form will be added to package.json.
  The form will use useForm() hook with register() on each field."
- validatorjs → "Validator.js will be added to package.json. Each
  field will be validated using validator utility functions."
- custom → "No library will be installed. Validation logic will be
  written as plain JavaScript functions in the component."

Do not ask any other question in this task.