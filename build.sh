#!/bin/sh
set -eu
rm -rf public
mkdir -p public
cp index.html public/
cp styles.css public/
cp robots.txt sitemap.xml public/
cp favicon.svg public/
cp -r static public/
