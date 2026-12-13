const assert=require('node:assert/strict')
assert.equal(terms.length,281);assert.equal(used.size,281)
for(const t of terms){
 assert(findTerms(t.de).items.includes(t),t.de)
 if(t.tr)assert(findTerms(t.tr).items.includes(t),t.tr)
}
for(const w of ['gericht','mahkeme','gerechtigket','abkommling','abkoemmling','grundrechte','is mahkemesi','hak ehliyeti','rechtsfaehigkeit','zulaessig','mass','Straße','asfdsfasfaf'])
 console.log(w,findTerms(w).items[0]?.de)
assert.equal(findTerms('gerechtigket').items[0].de,'die Gerechtigkeit')
assert.equal(findTerms('is mahkemesi').items[0].de,'das Arbeitsgericht')
assert.equal(findTerms('rechtsfaehigkeit').items[0].de,'die Rechtsfähigkeit')
assert.equal(findTerms('1234zxxy').items.length,0)
