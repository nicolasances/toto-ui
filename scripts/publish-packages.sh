#!/usr/bin/env bash
# Publishes every public workspace package whose version is not on npm yet.
# Packages whose version is already published are skipped without failing.
set -euo pipefail

for package_json in packages/*/package.json; do

    name=$(node -p "require('./$package_json').name")
    version=$(node -p "require('./$package_json').version")
    is_private=$(node -p "require('./$package_json').private === true")

    if [ "$is_private" = "true" ]; then
        echo "Skipping $name: private package"
        continue
    fi

    if npm view "$name@$version" version >/dev/null 2>&1; then
        echo "Skipping $name@$version: already on npm"
        continue
    fi

    echo "Publishing $name@$version"
    npm publish --workspace "$name" --access public

done
