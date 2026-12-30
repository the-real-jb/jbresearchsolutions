# Matomo 5.14.3 browser test fixture

`matomo.js` is copied unmodified from `matomo-5.14.3.tar.gz` in the official `matomo-org/matomo` GitHub release tagged `5.14.3`. `LICENSE.txt` is `matomo/js/LICENSE.txt` from the same archive. Keep both when updating the fixture.

Playwright serves this fixture from an intercepted request. It is not part of the site build and the tests never contact the live tracker.
