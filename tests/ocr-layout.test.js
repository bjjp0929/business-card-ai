import assert from "node:assert/strict";
import {test} from "node:test";
import {getOcrLayout,preferCorrectedOcr,reviewPhotoFields} from "../ocr-layout.js";
import {validCorners} from "../ocr-image.js";

test("retains OCR coordinates, blocks and confidence",()=>{
 const box={x0:5,y0:10,x1:200,y1:50};
 const data={blocks:[{bbox:box,paragraphs:[{lines:[{text:"김별하",confidence:93,bbox:box}]}]}]};
 assert.deepEqual(getOcrLayout(data),[{text:"김별하",confidence:93,box,block:1,blockBox:box}]);
});
test("cross-check flags disagreements and low confidence without guessing",()=>{
 const natural={name:"김별하",email:"hello@example.test",phone:"010-5550-0101"};
 const other={...natural,name:"김벌하"};
 const layout=[{text:natural.email,confidence:98},{text:natural.phone,confidence:62}];
 assert.deepEqual(reviewPhotoFields(natural,other,layout),["name","phone"]);
 assert.equal(preferCorrectedOcr({text:"telephone address",confidence:62},{text:"telephone",confidence:98}),false);
 assert.equal(preferCorrectedOcr({text:"telephone",confidence:62},{text:"telephone address",confidence:79}),true);
});
test("requires four ordered corners and rejects collapsed or crossed outlines",()=>{
 assert.ok(validCorners([[0,0],[.95,.1],[.9,.9],[.05,1]]));
 assert.ok(!validCorners([[0,0],[.9,.9],[.95,.1],[.05,1]]));
 assert.ok(!validCorners([[0,0],[.01,0],[.01,.01],[0,.01]]));
});
