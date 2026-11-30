#!/bin/bash
# usage: hdr.sh bg label  -> prints file header
cat <<H
/* v3.0: مشاهد $2 */
(function(){
var V=window.V11; V.BGEV=V.BGEV||{street:[],workshop:[],warehouse:[],merchant:[],ocean:[],zombie:[]};
function P(s){var o={};s.split(' ').forEach(function(t){if(!t)return;o[t[0]]=parseInt(t.slice(1),10);});return o;}
function E(title,art,lines,chs){V.BGEV.$1.push({title:title,art:art,lines:lines.map(function(l){var i=l.indexOf('|');return [l.slice(0,i),l.slice(i+1)];}),choices:chs.map(function(c){var o={t:c[0],eff:P(c[1]),out:c[2]};if(c[3])o.wisdom=c[3];return o;})});}
H
