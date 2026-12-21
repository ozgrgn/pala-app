# Old Firebase project redirect

The old B2B app was served from Firebase project `pala-a99d0`
(pala-a99d0.web.app / .firebaseapp.com). Dealers with old bookmarks are sent
to the same path on https://b2b.palaexport.de.

Deploy (from this folder):

    firebase deploy --only hosting --project pala-a99d0

Plan: after a few months, turn hosting off with
`firebase hosting:disable --project pala-a99d0`.
