# מוזיאון המודלים התיקופיים

An interactive Hebrew midterm for מבוא לימי הביניים המוקדמים. Students curate four exhibits in each of five galleries, arrange a visitor route and explain their argument about periodization.

![Museum entrance](review/entrance.jpg)

## Open the museum

Download [Museum Preview.html](Museum%20Preview.html) and open the saved file in a browser. The file includes the 3D museum, images and optional ambient sound. Choose **סיור פתיחה** for the walkthrough or **כניסה ישירה** to skip it. The sample installation leaves the student's choices empty.

The browser saves drafts locally. Students prepare a PDF for submission through the course platform. Drafts from the hosted site and the local copy are separate.

## Project files

- [Editable Blender model](Periodization%20Museum.blend) includes a furnished example, packed reference images and the entrance camera path.
- [Visual sources](Visual%20sources.md) distinguishes photographs, comparisons and illustrative models.
- [Browser app](preview/) contains the site files and [asset credits](preview/assets/records.json).
- [Studio](studio/) contains the editable source, build scripts and browser checks.

![Example gallery](review/end.jpg)

## Local development

From the repository root, run `python3 -m http.server 8742 --bind 127.0.0.1 -d preview` and open [the local museum](http://127.0.0.1:8742/).

To rebuild the web app, run `npm ci --prefix studio`, then `sh studio/compile.sh` and `python3 studio/package.py`. The first script rebuilds the HTML from the original template, tour and patch script, and bundles the renderer. The second creates the standalone HTML.

To regenerate the architecture from the scripts, use Blender 5.3 in a separate working copy. Running `blender --background --factory-startup --python-exit-code 1 --python studio/model.py` replaces the Blender file, web model and mount positions. Keep any manual Blender edits separately before running it. Rebuild the web app afterwards.
