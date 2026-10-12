# Architecture Rules

- Church public pages share `ChurchHeader` and live outside the `/app` staff layout so public identity stays consistent while the paused debt app remains isolated.
- Homepage search filters public page and section destinations locally; hero slides are manually controlled so navigation works without backend dependencies or unexpected motion.