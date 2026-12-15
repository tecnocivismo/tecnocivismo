#!/bin/sh
set -eu
mkdir -p public
cp index.html public/
cp styles.css public/
cp favicon.svg public/
cp -r static public/
