// 内蔵の練習用パターン。すべてこのアプリ用に作ったもの（公開リポジトリのため、他者のパターンは入れない）
const INC='*k to next marker, M1R, sm, k2, sm, M1L; rep from * ';
const HEAD=`Cast on 72 (80, 88) stitches, join in the round
# マーカーの順：後ろ中央から 後ろ半分・袖・前・袖・後ろ半分。間の2目がラグラン線
Markers: k13 (14, 16), pm, k2, pm, k6 (8, 8), pm, k2, pm, k26 (28, 32), pm, k2, pm, k6 (8, 8), pm, k2, pm, k to BOR
`;
const SLEEVE='k to next marker, rm, k2, rm, hold 38 (44, 48), cast on 6 (8, 10), rm, k2, rm, ';
const TAIL=`Should have 200 (224, 248) stitches
Divide: ${SLEEVE}${SLEEVE}k to BOR
Should have 136 (152, 172) stitches
身頃と袖：好みの長さまでメリヤス編み
`;
const SAMPLES={
raglan:{name:'練習用：ラグランヨーク（引き返しあり）',text:HEAD+`Row 1 (RS): ${INC}1 more time, k4, turn
Row 2 (WS): p to BOR, *p to next marker, M1Lp, sm, p2, sm, M1Rp; rep from * 1 more time, p4, turn
Row 3: k to BOR, ${INC}1 more time, k to 4 sts past previous turn, turn
Row 4: p to BOR, *p to next marker, M1Lp, sm, p2, sm, M1Rp; rep from * 1 more time, p to 4 sts past previous turn, turn
Knit to BOR
Round 1: ${INC}3 more times, k to BOR
Round 2: k all stitches
Work rounds 1-2 a total of 14 (16, 18) times
`+TAIL},
yoke:{name:'練習用：ラグランヨーク（引き返しなし）',text:HEAD+`Round 1: ${INC}3 more times, k to BOR
Round 2: k all stitches
Work rounds 1-2 a total of 16 (18, 20) times
`+TAIL},
lace:{name:'練習用：透かし編み（平編み）',text:`Cast on 25 stitches
Row 1 (RS): k2, *yo, k2, sk2p, k2, yo, k1; rep from * to last 7 sts, k7
Row 2 (WS): p all stitches
Row 3: k2, *k1, yo, k1, sk2p, k1, yo, k2; rep from * to last 7 sts, k7
Row 4: p all stitches
Work rows 1-4 a total of 3 times
`},
cable:{name:'練習用：縄編みと裏目（輪編み）',text:`Cast on 40 stitches, join in the round
Rounds 1-3: *p2, k6, p2; rep from * to end
Round 4: *p2, C6F, p2; rep from * to end
Rounds 5-6: *p2, k6, p2; rep from * to end
Work rounds 1-6 a total of 3 times
`}};
if(typeof module!='undefined')module.exports=SAMPLES;
