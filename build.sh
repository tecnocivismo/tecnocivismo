#!/bin/sh
set -eu

mkdir -p public/static
cp index.html styles.css favicon.svg public/
cp -R static/. public/static/
