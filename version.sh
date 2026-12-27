#!/bin/sh
# Run before each publish: stamps every script, stylesheet and photo link in index.html with a short content hash,
# so browsers fetch a changed file at once instead of using a saved copy.
cd "$(dirname "$0")" || exit 1
for f in css/*.css js/*.js assets/portrait.webp; do
  h=$(sha1sum "$f" | cut -c1-8)
  sed -i -E "s#(\"$f)(\?v=[0-9a-f]+)?\"#\1?v=$h\"#g" index.html
done
