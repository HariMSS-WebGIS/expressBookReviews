#!/bin/bash
cd "$(dirname "$0")/final_project" || exit 1
npm install >/dev/null 2>&1
npm install axios --save >/dev/null 2>&1
pkill -f "node index.js" >/dev/null 2>&1
node index.js > /tmp/server.log 2>&1 &
sleep 3
J=/tmp/cookies.txt; rm -f $J
run() { local f=$1; shift; { echo "\$ $*"; eval "$@"; echo; } > "../$f" 2>&1; }
run githubrepo "curl -s https://api.github.com/repos/HariMSS-WebGIS/expressBookReviews | grep -A 5 '\"parent\"'"
run getallbooks "curl -s localhost:5000/"
run getbooksbyISBN "curl -s localhost:5000/isbn/1"
run getbooksbyauthor "curl -s localhost:5000/author/Jane%20Austen"
run getbooksbytitle "curl -s localhost:5000/title/Things%20Fall%20Apart"
run getbookreview "curl -s localhost:5000/review/1"
run register "curl -s -X POST localhost:5000/register -H 'Content-Type: application/json' -d '{\"username\":\"hari\",\"password\":\"pass123\"}'"
run login "curl -s -c $J -X POST localhost:5000/customer/login -H 'Content-Type: application/json' -d '{\"username\":\"hari\",\"password\":\"pass123\"}'"
run reviewadded "curl -s -b $J -X PUT 'localhost:5000/customer/auth/review/1?review=Great%20book'"
run deletereview "curl -s -b $J -X DELETE localhost:5000/customer/auth/review/1"
pkill -f "node index.js" >/dev/null 2>&1
cd ..; clear
for f in githubrepo getallbooks getbooksbyISBN getbooksbyauthor getbooksbytitle getbookreview register login reviewadded deletereview; do echo "===== $f ====="; cat $f; done
