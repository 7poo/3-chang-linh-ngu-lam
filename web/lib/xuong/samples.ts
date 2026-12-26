// docs/38: bốn trò mẫu kèm sẵn hình, chơi được cả khi không có AI. Hình do chính drawSprite vẽ (deepseek-flash, 25/12/2026), đã qua cleanSvg.
import type { SavedGame } from "../lac/contract.ts";

export const SAMPLES: SavedGame[] = [
 {
  "id": "mau-dino",
  "spec": {
   "v": 1,
   "title": "Khủng long né thiên thạch",
   "kind": "hung",
   "hero": {
    "name": "Khủng long nón lá",
    "look": "khủng long con màu xanh lá đội nón lá, hai chân, cười tươi"
   },
   "things": [
    {
     "id": "a",
     "name": "Bánh mì",
     "look": "ổ bánh mì vàng giòn kẹp rau, mặt cười",
     "good": true,
     "points": 2,
     "size": 1.1,
     "rate": 0.8
    },
    {
     "id": "b",
     "name": "Dưa hấu",
     "look": "miếng dưa hấu đỏ hình tam giác, mặt cười",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "c",
     "name": "Thiên thạch",
     "look": "thiên thạch nâu đang cháy đuôi lửa, mặt cau có",
     "good": false,
     "points": 0,
     "size": 1.15,
     "rate": 0.6
    }
   ],
   "boss": {
    "name": "Vua thiên thạch",
    "look": "thiên thạch khổng lồ tím đội vương miện, lông mày dữ mà ngố",
    "at": 12,
    "throws": "c"
   },
   "brain": {
    "t": "luat",
    "rule": "chia_het",
    "n": 3
   },
   "level": 2,
   "twists": [],
   "sky": "#9fd8ff",
   "ground": "#7cc65a",
   "speed": 2,
   "lives": 3,
   "seconds": 30,
   "win": "Khủng long no căng bụng rồi!",
   "lose": "Ui da, thiên thạch cộc đầu! Chơi lại nha?",
   "hello": "Đói quá! Con hứng đúng bánh cho khủng long nha.",
   "more": [
    "Cho khủng long ăn là to lên",
    "Cho trời tối đầy sao",
    "Mưa bánh mì luôn đi"
   ]
  },
  "sprites": {
   "hero": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path fill=\"#5cc45c\" d=\"M128 150 Q170 158 182 132 Q158 138 137 132 Z\"/><polygon fill=\"#3aa63a\" points=\"118,92 128,68 138,96\"/><polygon fill=\"#3aa63a\" points=\"138,100 150,78 158,106\"/><polygon fill=\"#3aa63a\" points=\"98,90 106,66 116,94\"/><ellipse fill=\"#66cc66\" cx=\"112\" cy=\"138\" rx=\"52\" ry=\"42\"/><ellipse fill=\"#d9f7c4\" cx=\"118\" cy=\"152\" rx=\"34\" ry=\"26\"/><path fill=\"#5cc45c\" d=\"M84 160 Q80 186 92 186 Q104 186 102 164 Z\"/><path fill=\"#5cc45c\" d=\"M124 162 Q120 188 134 188 Q146 188 142 164 Z\"/><line stroke-width=\"3\" x1=\"84\" y1=\"185\" x2=\"80\" y2=\"185\"/><line stroke-width=\"3\" x1=\"92\" y1=\"185\" x2=\"92\" y2=\"185\"/><line stroke-width=\"3\" x1=\"126\" y1=\"187\" x2=\"122\" y2=\"187\"/><line stroke-width=\"3\" x1=\"134\" y1=\"187\" x2=\"134\" y2=\"187\"/><path fill=\"#5cc45c\" d=\"M72 134 Q56 142 58 154 Q68 154 78 146 Z\"/><path fill=\"#5cc45c\" d=\"M152 132 Q166 140 164 152 Q154 152 146 144 Z\"/><path fill=\"#66cc66\" d=\"M66 108 Q58 98 62 90 L88 88 Q96 100 92 112 Z\"/><ellipse fill=\"#66cc66\" cx=\"68\" cy=\"80\" rx=\"44\" ry=\"34\"/><ellipse fill=\"#66cc66\" cx=\"34\" cy=\"88\" rx=\"20\" ry=\"15\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"22\" cy=\"86\" r=\"2.5\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"30\" cy=\"88\" r=\"2.5\"/><path fill=\"none\" d=\"M24 98 Q38 106 50 98\"/><ellipse fill=\"#ffb3c1\" stroke=\"none\" cx=\"56\" cy=\"96\" rx=\"7\" ry=\"4.5\"/><circle fill=\"#ffffff\" cx=\"66\" cy=\"76\" r=\"10\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"68\" cy=\"77\" r=\"5.5\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"70\" cy=\"75\" r=\"2\"/><path fill=\"#f4d06f\" d=\"M22 52 Q68 6 114 52 Q68 40 22 52 Z\"/><path fill=\"#e0b54a\" d=\"M22 52 Q68 40 114 52 Q68 60 22 52 Z\"/><path stroke=\"#1f2a44\" stroke-width=\"3\" fill=\"none\" d=\"M68 14 L68 46\"/><path stroke=\"#1f2a44\" stroke-width=\"3\" fill=\"none\" d=\"M40 34 Q68 20 96 34\"/></g></svg>",
   "boss": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><polygon fill=\"#ffd93d\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"70,50 80,20 95,42 110,15 125,42 140,20 150,50\"/><rect fill=\"#ffb800\" stroke=\"#1f2a44\" stroke-width=\"4\" x=\"68\" y=\"48\" width=\"84\" height=\"16\" rx=\"4\"/><circle fill=\"#ff4d6d\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"95\" cy=\"42\" r=\"5\"/><circle fill=\"#4dd2ff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"120\" cy=\"42\" r=\"5\"/><circle fill=\"#ff4d6d\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"145\" cy=\"42\" r=\"5\"/><path fill=\"#9b5de5\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M55,80 C40,90 35,120 45,145 C55,170 80,182 110,182 C140,182 162,168 168,145 C174,122 170,92 155,80 C145,72 130,68 110,68 C90,68 68,72 55,80 Z\"/><ellipse fill=\"#7b3fc4\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"70\" cy=\"115\" rx=\"12\" ry=\"10\"/><ellipse fill=\"#7b3fc4\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"148\" cy=\"125\" rx=\"11\" ry=\"9\"/><ellipse fill=\"#7b3fc4\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"105\" cy=\"165\" rx=\"10\" ry=\"7\"/><circle fill=\"#7b3fc4\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"150\" cy=\"98\" r=\"6\"/><ellipse fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"82\" cy=\"105\" rx=\"14\" ry=\"16\"/><ellipse fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"132\" cy=\"105\" rx=\"14\" ry=\"16\"/><circle fill=\"#1f2a44\" cx=\"85\" cy=\"108\" r=\"7\"/><circle fill=\"#1f2a44\" cx=\"135\" cy=\"108\" r=\"7\"/><circle fill=\"#ffffff\" cx=\"88\" cy=\"104\" r=\"3\"/><circle fill=\"#ffffff\" cx=\"138\" cy=\"104\" r=\"3\"/><line stroke=\"#1f2a44\" stroke-width=\"6\" stroke-linecap=\"round\" x1=\"66\" y1=\"86\" x2=\"96\" y2=\"94\"/><line stroke=\"#1f2a44\" stroke-width=\"6\" stroke-linecap=\"round\" x1=\"148\" y1=\"86\" x2=\"118\" y2=\"94\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M90,135 Q107,150 125,138\"/><path stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" d=\"M95,140 L95,148\"/><path stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" d=\"M120,140 L120,148\"/><path fill=\"#ff6b9d\" stroke=\"#1f2a44\" stroke-width=\"3\" d=\"M95,148 Q107,155 120,148\"/><path fill=\"#ff9f1c\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M45,150 Q25,165 20,185 Q40,180 50,170 Z\"/><path fill=\"#ff4d6d\" stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linejoin=\"round\" d=\"M35,160 Q20,175 18,192 Q32,186 40,172 Z\"/></svg>",
   "a": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><path fill=\"#f2b44b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M30 90 Q25 50 60 40 Q100 30 140 40 Q175 50 170 90 Q170 100 160 100 L40 100 Q30 100 30 90 Z\"/><path fill=\"none\" stroke=\"#d98c2b\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M45 60 Q60 52 80 56\"/><path fill=\"none\" stroke=\"#d98c2b\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M100 50 Q120 48 140 56\"/><path fill=\"none\" stroke=\"#d98c2b\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M55 80 Q75 74 95 80\"/><path fill=\"none\" stroke=\"#d98c2b\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M115 80 Q135 74 155 80\"/><path fill=\"#5cc45c\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M28 100 Q20 112 34 118 Q30 130 48 130 Q50 142 68 138 Q78 148 92 140 Q106 150 120 140 Q138 148 148 136 Q166 138 166 126 Q180 120 172 108 Q180 100 168 100 Z\"/><path fill=\"#f26d5b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M40 104 Q100 96 160 104 L158 126 Q100 134 42 126 Z\"/><path fill=\"none\" stroke=\"#ffd95c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M52 112 Q60 106 68 112 Q76 118 84 112 Q92 106 100 112 Q108 118 116 112 Q124 106 132 112 Q140 118 148 112\"/><path fill=\"#f2b44b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M34 128 Q30 150 55 160 Q100 172 145 160 Q170 150 166 128 Q100 136 34 128 Z\"/><path fill=\"none\" stroke=\"#d98c2b\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M60 150 Q80 162 100 162\"/><path fill=\"none\" stroke=\"#d98c2b\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M110 162 Q130 160 145 150\"/><circle fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"78\" cy=\"72\" r=\"9\"/><circle fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"122\" cy=\"72\" r=\"9\"/><circle fill=\"#1f2a44\" cx=\"80\" cy=\"74\" r=\"4\"/><circle fill=\"#1f2a44\" cx=\"124\" cy=\"74\" r=\"4\"/><circle fill=\"#ffffff\" cx=\"82\" cy=\"72\" r=\"1.6\"/><circle fill=\"#ffffff\" cx=\"126\" cy=\"72\" r=\"1.6\"/><ellipse fill=\"#f9a0a0\" cx=\"58\" cy=\"88\" rx=\"8\" ry=\"5\"/><ellipse fill=\"#f9a0a0\" cx=\"142\" cy=\"88\" rx=\"8\" ry=\"5\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M86 88 Q100 100 114 88\"/></svg>",
   "b": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path fill=\"#ff5d6c\" d=\"M100 28 L182 164 L18 164 Z\"/><path fill=\"#ff8794\" d=\"M100 52 L162 150 L38 150 Z\"/><path fill=\"#ff5d6c\" d=\"M100 28 L106 37 L94 37 Z\"/><path fill=\"#5ad46f\" d=\"M22 154 L178 154 Q180 174 160 176 L40 176 Q20 174 22 154 Z\"/><path fill=\"#e8f56b\" d=\"M31 168 Q100 182 169 168 L163 178 Q100 190 37 178 Z\"/><ellipse fill=\"#1f2a44\" stroke=\"none\" cx=\"73\" cy=\"92\" rx=\"11\" ry=\"13\"/><ellipse fill=\"#1f2a44\" stroke=\"none\" cx=\"127\" cy=\"92\" rx=\"11\" ry=\"13\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"77\" cy=\"87\" r=\"4\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"131\" cy=\"87\" r=\"4\"/><path fill=\"none\" d=\"M82 118 Q100 138 118 118\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"53\" cy=\"72\" r=\"4\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"147\" cy=\"72\" r=\"4\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"65\" cy=\"120\" r=\"3\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"135\" cy=\"120\" r=\"3\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"100\" cy=\"130\" r=\"3\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"88\" cy=\"70\" r=\"3\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"112\" cy=\"70\" r=\"3\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"100\" cy=\"105\" r=\"2.5\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"86\" cy=\"108\" r=\"2.5\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"114\" cy=\"108\" r=\"2.5\"/></g></svg>",
   "c": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><path fill=\"#ff8a3d\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M118 62 C150 40 168 48 186 30 C172 58 166 62 180 80 C156 74 148 84 128 92 Z\"/><path fill=\"#ffd23f\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M108 108 C140 110 156 122 178 116 C160 136 160 148 174 162 C150 152 140 160 118 150 Z\"/><path fill=\"#ffd23f\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M100 58 C122 34 138 30 150 18 C146 44 150 50 160 62 C140 58 122 68 108 74 Z\"/><ellipse fill=\"#a9713c\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"86\" cy=\"106\" rx=\"56\" ry=\"52\"/><ellipse fill=\"#c98a4f\" cx=\"70\" cy=\"92\" rx=\"26\" ry=\"20\"/><ellipse fill=\"#8a5a2e\" cx=\"104\" cy=\"130\" rx=\"24\" ry=\"16\"/><circle fill=\"#8a5a2e\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"52\" cy=\"118\" r=\"9\"/><circle fill=\"#8a5a2e\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"100\" cy=\"72\" r=\"7\"/><circle fill=\"#8a5a2e\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"118\" cy=\"110\" r=\"6\"/><ellipse fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"66\" cy=\"100\" rx=\"13\" ry=\"15\"/><ellipse fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"106\" cy=\"100\" rx=\"13\" ry=\"15\"/><circle fill=\"#1f2a44\" cx=\"68\" cy=\"103\" r=\"6\"/><circle fill=\"#1f2a44\" cx=\"108\" cy=\"103\" r=\"6\"/><circle fill=\"#ffffff\" cx=\"70\" cy=\"100\" r=\"2\"/><circle fill=\"#ffffff\" cx=\"110\" cy=\"100\" r=\"2\"/><line stroke=\"#1f2a44\" stroke-width=\"6\" stroke-linecap=\"round\" x1=\"52\" y1=\"82\" x2=\"78\" y2=\"90\"/><line stroke=\"#1f2a44\" stroke-width=\"6\" stroke-linecap=\"round\" x1=\"120\" y1=\"82\" x2=\"94\" y2=\"90\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M68 132 Q86 120 106 132\"/></svg>"
  },
  "best": 0,
  "plays": 0,
  "updatedAt": 0
 },
 {
  "id": "mau-meo",
  "spec": {
   "v": 1,
   "title": "Mèo trốn bà ngoại",
   "kind": "duong",
   "hero": {
    "name": "Mèo mướp",
    "look": "con mèo mướp cam đeo mặt nạ ăn trộm, đang chạy, nhìn sang phải"
   },
   "things": [
    {
     "id": "a",
     "name": "Cá",
     "look": "con cá xanh mập mạp, mắt to, cười",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "c",
     "name": "Cái chổi",
     "look": "cây chổi rơm dựng đứng có mặt giận buồn cười",
     "good": false,
     "points": 0,
     "size": 1,
     "rate": 0.6
    }
   ],
   "boss": {
    "name": "Bà ngoại",
    "look": "bà ngoại tóc bạc búi, mặc đồ bộ hoa, cầm chổi, giận mà buồn cười",
    "at": 12,
    "throws": "c"
   },
   "brain": {
    "t": "duong",
    "size": 4,
    "pick": 2
   },
   "level": 2,
   "twists": [],
   "sky": "#ffd9a8",
   "ground": "#d9a066",
   "speed": 2,
   "lives": 3,
   "seconds": 30,
   "win": "Mèo ôm cá chạy thoát rồi, hihi!",
   "lose": "Bà ngoại bắt được rồi! Tính đường lại nha?",
   "hello": "Suỵt! Con vẽ đường cho mèo lấy cá nha.",
   "more": [
    "Phải lấy tới ba con cá",
    "Trời tối để mèo trốn",
    "Đổi mèo thành cún"
   ]
  },
  "sprites": {
   "hero": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><path fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M42 130 C18 120 10 92 26 76 C34 68 46 74 42 86 C34 104 42 112 54 116 Z\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M24 92 C28 86 32 92 30 98\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M18 106 C24 102 28 108 30 114\"/><path fill=\"#e08a1e\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M56 150 C44 168 42 180 50 182 C58 183 66 176 72 166 Z\"/><path fill=\"#e08a1e\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M96 150 C88 166 88 180 96 182 C104 183 112 176 116 164 Z\"/><ellipse fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"96\" cy=\"122\" rx=\"52\" ry=\"36\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M62 100 C66 108 70 112 68 120\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M80 92 C84 100 88 106 86 114\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M46 112 C50 120 54 124 52 132\"/><ellipse fill=\"#fde7b0\" stroke=\"none\" cx=\"98\" cy=\"138\" rx=\"36\" ry=\"18\"/><path fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M132 138 C134 158 126 176 118 176 C110 175 106 166 110 152 Z\"/><path fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M66 140 C58 158 52 174 60 178 C68 180 78 172 84 158 Z\"/><ellipse fill=\"#fdf6e3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"62\" cy=\"178\" rx=\"10\" ry=\"6\"/><ellipse fill=\"#fdf6e3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"118\" cy=\"174\" rx=\"10\" ry=\"6\"/><ellipse fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"134\" cy=\"82\" rx=\"42\" ry=\"38\"/><polygon fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"108,56 104,24 132,44\"/><polygon fill=\"#f9a8b4\" points=\"112,50 110,32 126,45\"/><polygon fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"150,46 168,22 172,56\"/><polygon fill=\"#f9a8b4\" points=\"154,46 166,30 168,52\"/><path fill=\"#2b3a67\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M94 74 C96 60 118 58 134 62 C150 58 176 60 178 76 C179 90 168 98 154 96 C146 95 140 90 134 88 C128 90 122 95 114 96 C100 98 92 88 94 74 Z\"/><ellipse fill=\"#fdf6e3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"116\" cy=\"78\" rx=\"12\" ry=\"9\"/><ellipse fill=\"#fdf6e3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"154\" cy=\"78\" rx=\"12\" ry=\"9\"/><circle fill=\"#1f2a44\" cx=\"120\" cy=\"78\" r=\"5\"/><circle fill=\"#1f2a44\" cx=\"158\" cy=\"78\" r=\"5\"/><circle fill=\"#ffffff\" cx=\"121.5\" cy=\"76\" r=\"1.8\"/><circle fill=\"#ffffff\" cx=\"159.5\" cy=\"76\" r=\"1.8\"/><polygon fill=\"#f9a8b4\" stroke=\"#1f2a44\" stroke-width=\"2.5\" stroke-linejoin=\"round\" points=\"134,94 140,98 128,98\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" d=\"M134 99 C134 104 128 105 125 103\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" d=\"M134 99 C134 104 140 105 143 103\"/><line stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" x1=\"88\" y1=\"92\" x2=\"66\" y2=\"88\"/><line stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" x1=\"88\" y1=\"99\" x2=\"66\" y2=\"101\"/><line stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" x1=\"176\" y1=\"92\" x2=\"196\" y2=\"88\"/><line stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" x1=\"176\" y1=\"99\" x2=\"196\" y2=\"101\"/><path stroke=\"#c2410c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M134 44 L134 58\"/><path stroke=\"#c2410c\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M122 50 L124 60\"/><path stroke=\"#c2410c\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M146 50 L144 60\"/></svg>",
   "boss": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><line stroke=\"#1f2a44\" stroke-width=\"8\" stroke-linecap=\"round\" x1=\"155\" y1=\"60\" x2=\"130\" y2=\"170\"/><polygon fill=\"#d9a345\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"122,165 140,160 148,185 120,190\"/><line stroke=\"#1f2a44\" stroke-width=\"2\" x1=\"126\" y1=\"172\" x2=\"144\" y2=\"168\"/><line stroke=\"#1f2a44\" stroke-width=\"2\" x1=\"124\" y1=\"180\" x2=\"146\" y2=\"176\"/><path fill=\"#f7c8d8\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M70,120 Q60,150 68,185 L130,185 Q138,150 128,120 Z\"/><circle fill=\"#ff5a7a\" cx=\"85\" cy=\"145\" r=\"4\"/><circle fill=\"#ff5a7a\" cx=\"110\" cy=\"158\" r=\"4\"/><circle fill=\"#ff5a7a\" cx=\"95\" cy=\"172\" r=\"4\"/><circle fill=\"#ff8fa8\" cx=\"120\" cy=\"138\" r=\"3\"/><circle fill=\"#ff8fa8\" cx=\"78\" cy=\"165\" r=\"3\"/><circle fill=\"#ff8fa8\" cx=\"102\" cy=\"132\" r=\"3\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"14\" stroke-linecap=\"round\" d=\"M128,125 Q145,120 150,105\"/><path fill=\"none\" stroke=\"#f5c9a0\" stroke-width=\"8\" stroke-linecap=\"round\" d=\"M128,125 Q145,120 150,105\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"14\" stroke-linecap=\"round\" d=\"M72,125 Q58,140 70,155\"/><path fill=\"none\" stroke=\"#f5c9a0\" stroke-width=\"8\" stroke-linecap=\"round\" d=\"M72,125 Q58,140 70,155\"/><circle fill=\"#f5c9a0\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"100\" cy=\"80\" r=\"42\"/><path fill=\"#d8dde6\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M58,78 Q55,40 80,35 Q100,25 120,35 Q145,40 142,78 Q140,55 120,50 Q100,45 80,50 Q60,55 58,78 Z\"/><circle fill=\"#d8dde6\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"100\" cy=\"32\" r=\"16\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"2\" d=\"M92,28 Q100,22 108,28\"/><line stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" x1=\"78\" y1=\"68\" x2=\"92\" y2=\"74\"/><line stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" x1=\"122\" y1=\"68\" x2=\"108\" y2=\"74\"/><circle fill=\"white\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"86\" cy=\"84\" r=\"8\"/><circle fill=\"white\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"114\" cy=\"84\" r=\"8\"/><circle fill=\"#1f2a44\" cx=\"88\" cy=\"85\" r=\"4\"/><circle fill=\"#1f2a44\" cx=\"116\" cy=\"85\" r=\"4\"/><circle fill=\"white\" cx=\"90\" cy=\"83\" r=\"1.5\"/><circle fill=\"white\" cx=\"118\" cy=\"83\" r=\"1.5\"/><ellipse fill=\"#ff8fa8\" opacity=\"0.7\" cx=\"74\" cy=\"96\" rx=\"7\" ry=\"5\"/><ellipse fill=\"#ff8fa8\" opacity=\"0.7\" cx=\"126\" cy=\"96\" rx=\"7\" ry=\"5\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M86,108 Q100,114 114,108\"/><path fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"3\" d=\"M86,108 Q100,102 114,108\"/><path fill=\"#7ec8f0\" stroke=\"#1f2a44\" stroke-width=\"2\" d=\"M135,65 Q140,58 140,66 Q140,72 135,70 Z\"/><ellipse fill=\"#7ec8f0\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"80\" cy=\"190\" rx=\"14\" ry=\"7\"/><ellipse fill=\"#7ec8f0\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"112\" cy=\"190\" rx=\"14\" ry=\"7\"/></svg>",
   "a": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path fill=\"#4aa8e0\" d=\"M166 100 L196 78 L196 122 Z\"/><path fill=\"#3a86c8\" d=\"M118 116 L132 152 L104 136 Z\"/><path fill=\"#9fd8ff\" d=\"M132 74 L146 52 L156 76 L146 92 Z\"/><ellipse fill=\"#4aa8e0\" cx=\"100\" cy=\"100\" rx=\"74\" ry=\"52\"/><ellipse fill=\"#7fc9f2\" stroke=\"none\" cx=\"100\" cy=\"116\" rx=\"56\" ry=\"30\"/><path fill=\"#3a86c8\" stroke=\"none\" d=\"M40 76 Q70 58 104 68 Q78 70 60 82 Z\"/><path fill=\"#3a86c8\" stroke=\"none\" d=\"M34 100 Q44 122 58 130 Q44 124 30 102 Z\"/><circle fill=\"#ffffff\" cx=\"112\" cy=\"94\" r=\"16\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"115\" cy=\"95\" r=\"9\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"118\" cy=\"91\" r=\"3.2\"/><path fill=\"none\" d=\"M188 86 Q176 100 188 114\"/><path fill=\"none\" d=\"M150 76 Q162 64 172 70\"/><path fill=\"none\" d=\"M168 130 Q160 122 168 116\"/><ellipse fill=\"#ff9db5\" cx=\"128\" cy=\"120\" rx=\"10\" ry=\"5\"/></g></svg>",
   "c": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path fill=\"#b5651d\" d=\"M92 22 L108 22 L106 86 L94 86 Z\"/><path stroke=\"#8a4a12\" stroke-width=\"3\" d=\"M100 14 L100 92\"/><path fill=\"#e8a33d\" d=\"M88 86 L112 86 L118 100 L82 100 Z\"/><path fill=\"#f2c14e\" d=\"M84 100 L116 100 L132 170 L68 170 Z\"/><path stroke=\"#d99a2b\" stroke-width=\"3\" d=\"M92 100 L80 170 M100 100 L100 170 M108 100 L120 170\"/><path stroke=\"#d99a2b\" stroke-width=\"3\" d=\"M82 100 L70 168 M118 100 L130 168\"/><path stroke=\"#c98a22\" stroke-width=\"3\" d=\"M76 150 L124 150\"/><path stroke=\"#c98a22\" stroke-width=\"3\" d=\"M72 162 L128 162\"/><circle fill=\"#ffffff\" cx=\"90\" cy=\"68\" r=\"9\"/><circle fill=\"#ffffff\" cx=\"110\" cy=\"68\" r=\"9\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"91\" cy=\"69\" r=\"4\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"109\" cy=\"69\" r=\"4\"/><path stroke=\"#1f2a44\" stroke-width=\"4\" d=\"M78 52 L96 58\"/><path stroke=\"#1f2a44\" stroke-width=\"4\" d=\"M122 52 L104 58\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" d=\"M90 82 Q100 76 110 82\"/></g></svg>"
  },
  "best": 0,
  "plays": 0,
  "updatedAt": 0
 },
 {
  "id": "mau-ca",
  "spec": {
   "v": 1,
   "title": "Ai ăn trộm cá của bà?",
   "kind": "tham_tu",
   "hero": {
    "name": "Bà ngoại",
    "look": "bà ngoại tóc bạc búi, mặc đồ bộ hoa, cầm chổi, giận mà buồn cười"
   },
   "things": [
    {
     "id": "a",
     "name": "Mèo",
     "look": "con mèo mướp cam đeo mặt nạ ăn trộm, đang chạy, nhìn sang phải",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "c",
     "name": "Cái chổi",
     "look": "cây chổi rơm dựng đứng có mặt giận buồn cười",
     "good": false,
     "points": 0,
     "size": 1,
     "rate": 0.6
    }
   ],
   "brain": {
    "t": "suy_luan",
    "suspects": 4
   },
   "level": 2,
   "twists": [],
   "sky": "#c9b6ff",
   "ground": "#9a7fd1",
   "speed": 2,
   "lives": 3,
   "seconds": 30,
   "win": "Bắt đúng rồi! Trả cá cho bà nha.",
   "lose": "Kẻ trộm chuồn mất! Điều tra lại nha?",
   "hello": "Cá của bà mất tiêu! Con làm thám tử nha.",
   "more": [
    "Thêm nhiều mèo bị nghi",
    "Đổi mèo thành cún",
    "Điều tra ban đêm"
   ]
  },
  "sprites": {
   "hero": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><line stroke=\"#1f2a44\" stroke-width=\"8\" stroke-linecap=\"round\" x1=\"155\" y1=\"60\" x2=\"130\" y2=\"170\"/><polygon fill=\"#d9a345\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"122,165 140,160 148,185 120,190\"/><line stroke=\"#1f2a44\" stroke-width=\"2\" x1=\"126\" y1=\"172\" x2=\"144\" y2=\"168\"/><line stroke=\"#1f2a44\" stroke-width=\"2\" x1=\"124\" y1=\"180\" x2=\"146\" y2=\"176\"/><path fill=\"#f7c8d8\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M70,120 Q60,150 68,185 L130,185 Q138,150 128,120 Z\"/><circle fill=\"#ff5a7a\" cx=\"85\" cy=\"145\" r=\"4\"/><circle fill=\"#ff5a7a\" cx=\"110\" cy=\"158\" r=\"4\"/><circle fill=\"#ff5a7a\" cx=\"95\" cy=\"172\" r=\"4\"/><circle fill=\"#ff8fa8\" cx=\"120\" cy=\"138\" r=\"3\"/><circle fill=\"#ff8fa8\" cx=\"78\" cy=\"165\" r=\"3\"/><circle fill=\"#ff8fa8\" cx=\"102\" cy=\"132\" r=\"3\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"14\" stroke-linecap=\"round\" d=\"M128,125 Q145,120 150,105\"/><path fill=\"none\" stroke=\"#f5c9a0\" stroke-width=\"8\" stroke-linecap=\"round\" d=\"M128,125 Q145,120 150,105\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"14\" stroke-linecap=\"round\" d=\"M72,125 Q58,140 70,155\"/><path fill=\"none\" stroke=\"#f5c9a0\" stroke-width=\"8\" stroke-linecap=\"round\" d=\"M72,125 Q58,140 70,155\"/><circle fill=\"#f5c9a0\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"100\" cy=\"80\" r=\"42\"/><path fill=\"#d8dde6\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M58,78 Q55,40 80,35 Q100,25 120,35 Q145,40 142,78 Q140,55 120,50 Q100,45 80,50 Q60,55 58,78 Z\"/><circle fill=\"#d8dde6\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"100\" cy=\"32\" r=\"16\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"2\" d=\"M92,28 Q100,22 108,28\"/><line stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" x1=\"78\" y1=\"68\" x2=\"92\" y2=\"74\"/><line stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" x1=\"122\" y1=\"68\" x2=\"108\" y2=\"74\"/><circle fill=\"white\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"86\" cy=\"84\" r=\"8\"/><circle fill=\"white\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"114\" cy=\"84\" r=\"8\"/><circle fill=\"#1f2a44\" cx=\"88\" cy=\"85\" r=\"4\"/><circle fill=\"#1f2a44\" cx=\"116\" cy=\"85\" r=\"4\"/><circle fill=\"white\" cx=\"90\" cy=\"83\" r=\"1.5\"/><circle fill=\"white\" cx=\"118\" cy=\"83\" r=\"1.5\"/><ellipse fill=\"#ff8fa8\" opacity=\"0.7\" cx=\"74\" cy=\"96\" rx=\"7\" ry=\"5\"/><ellipse fill=\"#ff8fa8\" opacity=\"0.7\" cx=\"126\" cy=\"96\" rx=\"7\" ry=\"5\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M86,108 Q100,114 114,108\"/><path fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"3\" d=\"M86,108 Q100,102 114,108\"/><path fill=\"#7ec8f0\" stroke=\"#1f2a44\" stroke-width=\"2\" d=\"M135,65 Q140,58 140,66 Q140,72 135,70 Z\"/><ellipse fill=\"#7ec8f0\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"80\" cy=\"190\" rx=\"14\" ry=\"7\"/><ellipse fill=\"#7ec8f0\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"112\" cy=\"190\" rx=\"14\" ry=\"7\"/></svg>",
   "a": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><path fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M42 130 C18 120 10 92 26 76 C34 68 46 74 42 86 C34 104 42 112 54 116 Z\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M24 92 C28 86 32 92 30 98\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M18 106 C24 102 28 108 30 114\"/><path fill=\"#e08a1e\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M56 150 C44 168 42 180 50 182 C58 183 66 176 72 166 Z\"/><path fill=\"#e08a1e\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M96 150 C88 166 88 180 96 182 C104 183 112 176 116 164 Z\"/><ellipse fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"96\" cy=\"122\" rx=\"52\" ry=\"36\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M62 100 C66 108 70 112 68 120\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M80 92 C84 100 88 106 86 114\"/><path fill=\"none\" stroke=\"#c2410c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M46 112 C50 120 54 124 52 132\"/><ellipse fill=\"#fde7b0\" stroke=\"none\" cx=\"98\" cy=\"138\" rx=\"36\" ry=\"18\"/><path fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M132 138 C134 158 126 176 118 176 C110 175 106 166 110 152 Z\"/><path fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M66 140 C58 158 52 174 60 178 C68 180 78 172 84 158 Z\"/><ellipse fill=\"#fdf6e3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"62\" cy=\"178\" rx=\"10\" ry=\"6\"/><ellipse fill=\"#fdf6e3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"118\" cy=\"174\" rx=\"10\" ry=\"6\"/><ellipse fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"134\" cy=\"82\" rx=\"42\" ry=\"38\"/><polygon fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"108,56 104,24 132,44\"/><polygon fill=\"#f9a8b4\" points=\"112,50 110,32 126,45\"/><polygon fill=\"#f59e0b\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"150,46 168,22 172,56\"/><polygon fill=\"#f9a8b4\" points=\"154,46 166,30 168,52\"/><path fill=\"#2b3a67\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M94 74 C96 60 118 58 134 62 C150 58 176 60 178 76 C179 90 168 98 154 96 C146 95 140 90 134 88 C128 90 122 95 114 96 C100 98 92 88 94 74 Z\"/><ellipse fill=\"#fdf6e3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"116\" cy=\"78\" rx=\"12\" ry=\"9\"/><ellipse fill=\"#fdf6e3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"154\" cy=\"78\" rx=\"12\" ry=\"9\"/><circle fill=\"#1f2a44\" cx=\"120\" cy=\"78\" r=\"5\"/><circle fill=\"#1f2a44\" cx=\"158\" cy=\"78\" r=\"5\"/><circle fill=\"#ffffff\" cx=\"121.5\" cy=\"76\" r=\"1.8\"/><circle fill=\"#ffffff\" cx=\"159.5\" cy=\"76\" r=\"1.8\"/><polygon fill=\"#f9a8b4\" stroke=\"#1f2a44\" stroke-width=\"2.5\" stroke-linejoin=\"round\" points=\"134,94 140,98 128,98\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" d=\"M134 99 C134 104 128 105 125 103\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" d=\"M134 99 C134 104 140 105 143 103\"/><line stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" x1=\"88\" y1=\"92\" x2=\"66\" y2=\"88\"/><line stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" x1=\"88\" y1=\"99\" x2=\"66\" y2=\"101\"/><line stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" x1=\"176\" y1=\"92\" x2=\"196\" y2=\"88\"/><line stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" x1=\"176\" y1=\"99\" x2=\"196\" y2=\"101\"/><path stroke=\"#c2410c\" stroke-width=\"5\" stroke-linecap=\"round\" d=\"M134 44 L134 58\"/><path stroke=\"#c2410c\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M122 50 L124 60\"/><path stroke=\"#c2410c\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M146 50 L144 60\"/></svg>",
   "c": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path fill=\"#b5651d\" d=\"M92 22 L108 22 L106 86 L94 86 Z\"/><path stroke=\"#8a4a12\" stroke-width=\"3\" d=\"M100 14 L100 92\"/><path fill=\"#e8a33d\" d=\"M88 86 L112 86 L118 100 L82 100 Z\"/><path fill=\"#f2c14e\" d=\"M84 100 L116 100 L132 170 L68 170 Z\"/><path stroke=\"#d99a2b\" stroke-width=\"3\" d=\"M92 100 L80 170 M100 100 L100 170 M108 100 L120 170\"/><path stroke=\"#d99a2b\" stroke-width=\"3\" d=\"M82 100 L70 168 M118 100 L130 168\"/><path stroke=\"#c98a22\" stroke-width=\"3\" d=\"M76 150 L124 150\"/><path stroke=\"#c98a22\" stroke-width=\"3\" d=\"M72 162 L128 162\"/><circle fill=\"#ffffff\" cx=\"90\" cy=\"68\" r=\"9\"/><circle fill=\"#ffffff\" cx=\"110\" cy=\"68\" r=\"9\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"91\" cy=\"69\" r=\"4\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"109\" cy=\"69\" r=\"4\"/><path stroke=\"#1f2a44\" stroke-width=\"4\" d=\"M78 52 L96 58\"/><path stroke=\"#1f2a44\" stroke-width=\"4\" d=\"M122 52 L104 58\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" d=\"M90 82 Q100 76 110 82\"/></g></svg>"
  },
  "best": 0,
  "plays": 0,
  "updatedAt": 0
 },
 {
  "id": "mau-ech",
  "spec": {
   "v": 1,
   "title": "Ếch bay lên mặt trăng",
   "kind": "nhay",
   "hero": {
    "name": "Ếch phi hành gia",
    "look": "chú ếch xanh đội mũ phi hành gia bong bóng trong suốt"
   },
   "things": [
    {
     "id": "a",
     "name": "Ngôi sao",
     "look": "ngôi sao vàng mũm mĩm đang cười",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "b",
     "name": "Bánh vòng",
     "look": "bánh donut hồng rắc cốm",
     "good": true,
     "points": 2,
     "size": 1,
     "rate": 0.4
    },
    {
     "id": "c",
     "name": "Mây cáu",
     "look": "đám mây xám đen cau có có tia sét vàng",
     "good": false,
     "points": 0,
     "size": 1,
     "rate": 0.6
    }
   ],
   "brain": {
    "t": "day",
    "rule": "cong_deu"
   },
   "level": 2,
   "twists": [
    "ban_dem"
   ],
   "sky": "#1d2250",
   "ground": "#8a8fc7",
   "speed": 2,
   "lives": 3,
   "seconds": 30,
   "win": "Ếch chạm tới mặt trăng rồi!",
   "lose": "Ếch rơi cái bịch! Nhảy lại nha?",
   "hello": "Ộp! Con đưa ếch lên mặt trăng nha.",
   "more": [
    "Cho ếch nhẹ như bong bóng",
    "Thêm trùm mây thật bự",
    "Sao nhân đôi điểm"
   ]
  },
  "sprites": {
   "hero": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse fill=\"#5ec95e\" cx=\"100\" cy=\"150\" rx=\"52\" ry=\"38\"/><ellipse fill=\"#b8f0a8\" stroke=\"none\" cx=\"100\" cy=\"160\" rx=\"32\" ry=\"22\"/><ellipse fill=\"#4bb64b\" cx=\"58\" cy=\"178\" rx=\"18\" ry=\"10\"/><ellipse fill=\"#4bb64b\" cx=\"142\" cy=\"178\" rx=\"18\" ry=\"10\"/><ellipse fill=\"#4bb64b\" transform=\"rotate(-20 52 140)\" cx=\"52\" cy=\"140\" rx=\"12\" ry=\"16\"/><ellipse fill=\"#4bb64b\" transform=\"rotate(20 148 140)\" cx=\"148\" cy=\"140\" rx=\"12\" ry=\"16\"/><ellipse fill=\"#6fd96f\" cx=\"100\" cy=\"108\" rx=\"44\" ry=\"34\"/><circle fill=\"#6fd96f\" cx=\"74\" cy=\"84\" r=\"17\"/><circle fill=\"#6fd96f\" cx=\"126\" cy=\"84\" r=\"17\"/><circle fill=\"#ffffff\" cx=\"74\" cy=\"84\" r=\"11\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"77\" cy=\"86\" r=\"6\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"79\" cy=\"83\" r=\"2.2\"/><circle fill=\"#ffffff\" cx=\"126\" cy=\"84\" r=\"11\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"129\" cy=\"86\" r=\"6\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"131\" cy=\"83\" r=\"2.2\"/><ellipse fill=\"#ff9ec4\" stroke=\"none\" cx=\"60\" cy=\"112\" rx=\"8\" ry=\"5\"/><ellipse fill=\"#ff9ec4\" stroke=\"none\" cx=\"140\" cy=\"112\" rx=\"8\" ry=\"5\"/><path fill=\"none\" stroke-width=\"4\" d=\"M82 112 Q100 130 118 112\"/><circle fill=\"#d6f2ff\" fill-opacity=\"0.35\" cx=\"100\" cy=\"76\" r=\"46\"/><circle fill=\"none\" stroke-width=\"4\" cx=\"100\" cy=\"76\" r=\"46\"/><ellipse fill=\"#c9ccd6\" cx=\"100\" cy=\"120\" rx=\"40\" ry=\"9\"/><path fill=\"none\" stroke=\"#ffffff\" stroke-width=\"5\" stroke-opacity=\"0.85\" d=\"M70 52 Q78 38 94 36\"/><circle fill=\"#ffffff\" stroke=\"none\" fill-opacity=\"0.8\" cx=\"126\" cy=\"102\" r=\"4\"/></g></svg>",
   "a": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><polygon fill=\"#ffd23f\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"100,14 124,70 186,76 140,118 153,178 100,148 47,178 60,118 14,76 76,70\"/><circle fill=\"#1f2a44\" cx=\"78\" cy=\"96\" r=\"11\"/><circle fill=\"#1f2a44\" cx=\"122\" cy=\"96\" r=\"11\"/><circle fill=\"#ffffff\" cx=\"81\" cy=\"92\" r=\"4\"/><circle fill=\"#ffffff\" cx=\"125\" cy=\"92\" r=\"4\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M78 122 Q100 148 122 122\"/><ellipse fill=\"#ff8a5c\" opacity=\"0.85\" cx=\"62\" cy=\"118\" rx=\"9\" ry=\"6\"/><ellipse fill=\"#ff8a5c\" opacity=\"0.85\" cx=\"138\" cy=\"118\" rx=\"9\" ry=\"6\"/></svg>",
   "b": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse fill=\"#f7a8c4\" cx=\"100\" cy=\"105\" rx=\"78\" ry=\"72\"/><ellipse fill=\"#ffd1e0\" cx=\"100\" cy=\"94\" rx=\"62\" ry=\"52\"/><ellipse fill=\"#f7a8c4\" cx=\"100\" cy=\"94\" rx=\"30\" ry=\"24\"/><ellipse fill=\"#200e1a\" cx=\"100\" cy=\"94\" rx=\"20\" ry=\"16\"/><circle fill=\"#fff59d\" cx=\"62\" cy=\"72\" r=\"6\"/><circle fill=\"#8be0a4\" cx=\"82\" cy=\"58\" r=\"5\"/><circle fill=\"#fff59d\" cx=\"110\" cy=\"52\" r=\"6\"/><circle fill=\"#8be0a4\" cx=\"136\" cy=\"64\" r=\"5\"/><circle fill=\"#fff59d\" cx=\"150\" cy=\"86\" r=\"6\"/><circle fill=\"#8be0a4\" cx=\"142\" cy=\"112\" r=\"5\"/><circle fill=\"#fff59d\" cx=\"122\" cy=\"132\" r=\"6\"/><circle fill=\"#8be0a4\" cx=\"94\" cy=\"138\" r=\"5\"/><circle fill=\"#fff59d\" cx=\"70\" cy=\"124\" r=\"6\"/><circle fill=\"#8be0a4\" cx=\"56\" cy=\"100\" r=\"5\"/><circle fill=\"#ffffff\" cx=\"72\" cy=\"86\" r=\"4\"/><circle fill=\"#ffffff\" cx=\"128\" cy=\"76\" r=\"4\"/><circle fill=\"#ffffff\" cx=\"120\" cy=\"116\" r=\"4\"/><circle fill=\"#ffffff\" cx=\"84\" cy=\"120\" r=\"4\"/></g></svg>",
   "c": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><polygon fill=\"#ffd23f\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" points=\"102,118 120,118 108,146 126,146 96,192 108,158 92,158\"/><path fill=\"#4a5568\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M58 118 C36 118 24 102 30 84 C34 70 48 62 62 66 C66 46 86 34 106 40 C118 30 140 32 148 48 C164 44 178 56 176 74 C188 78 196 92 190 108 C186 118 176 124 164 124 L64 124 C60 124 58 122 58 118 Z\"/><path fill=\"#374151\" stroke=\"none\" d=\"M58 118 C48 118 43 112 44 104 C48 112 56 114 66 114 L164 114 C176 114 184 110 188 102 C192 112 186 122 174 124 L64 124 C60 124 58 122 58 118 Z\"/><line stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" x1=\"66\" y1=\"82\" x2=\"88\" y2=\"90\"/><line stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" x1=\"134\" y1=\"82\" x2=\"112\" y2=\"90\"/><circle fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"78\" cy=\"100\" r=\"9\"/><circle fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"122\" cy=\"100\" r=\"9\"/><circle fill=\"#1f2a44\" cx=\"80\" cy=\"102\" r=\"4\"/><circle fill=\"#1f2a44\" cx=\"120\" cy=\"102\" r=\"4\"/><circle fill=\"#ffffff\" cx=\"82\" cy=\"99\" r=\"1.5\"/><circle fill=\"#ffffff\" cx=\"122\" cy=\"99\" r=\"1.5\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"3.5\" stroke-linecap=\"round\" d=\"M94 114 C98 110 102 110 106 114\"/></svg>"
  },
  "best": 0,
  "plays": 0,
  "updatedAt": 0
 },
 {
  "id": "mau-matma",
  "spec": {
   "v": 1,
   "title": "Két sắt của bác Rùa",
   "kind": "mat_ma",
   "hero": {
    "name": "Bác Rùa",
    "look": "bác rùa giữ két sắt, mai xanh, đeo kính tròn, cười hiền"
   },
   "things": [
    {
     "id": "a",
     "name": "Cá xanh",
     "look": "con cá màu xanh dương mũm mĩm",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "b",
     "name": "Táo đỏ",
     "look": "quả táo đỏ mặt cười",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "c",
     "name": "Hoa vàng",
     "look": "bông hoa vàng năm cánh mặt cười",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "d",
     "name": "Nấm tím",
     "look": "cây nấm tím chấm trắng",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "e",
     "name": "Bướm hồng",
     "look": "con bướm hồng cánh to",
     "good": false,
     "points": 0,
     "size": 1,
     "rate": 0.6
    }
   ],
   "brain": {
    "t": "mat_ma"
   },
   "level": 2,
   "twists": [],
   "sky": "#c9e8ff",
   "ground": "#9fd47a",
   "speed": 2,
   "lives": 3,
   "seconds": 30,
   "win": "Két mở rồi! Con phá mã giỏi quá!",
   "lose": "Két vẫn khóa. Đọc dấu kỹ rồi thử lại nha!",
   "hello": "Bác quên mã két rồi, con giúp bác đoán nha!",
   "more": [
    "Thêm ông trùm trộm mã",
    "Cho trời tối có nhiều sao",
    "Đổi sang rương kho báu"
   ]
  },
  "sprites": {
   "hero": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><ellipse fill=\"#4fbf7a\" cx=\"100\" cy=\"120\" rx=\"72\" ry=\"58\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" d=\"M100 62 L100 178 M32 120 H168 M56 78 L144 162 M144 78 L56 162\"/><ellipse fill=\"#8fe0a8\" cx=\"100\" cy=\"120\" rx=\"30\" ry=\"24\"/><ellipse fill=\"#f2d59b\" cx=\"100\" cy=\"168\" rx=\"58\" ry=\"18\"/><ellipse fill=\"#f2d59b\" cx=\"42\" cy=\"180\" rx=\"16\" ry=\"12\"/><ellipse fill=\"#f2d59b\" cx=\"158\" cy=\"180\" rx=\"16\" ry=\"12\"/><g><ellipse fill=\"#f7e0a3\" cx=\"100\" cy=\"46\" rx=\"44\" ry=\"36\"/><circle fill=\"#ffffff\" cx=\"82\" cy=\"44\" r=\"14\"/><circle fill=\"#ffffff\" cx=\"118\" cy=\"44\" r=\"14\"/><path fill=\"none\" d=\"M96 44 H104\"/><path fill=\"none\" d=\"M68 44 H62 M132 44 H138\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"84\" cy=\"46\" r=\"5\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"116\" cy=\"46\" r=\"5\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"86\" cy=\"44\" r=\"2\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"118\" cy=\"44\" r=\"2\"/><ellipse fill=\"#ff9fb2\" stroke=\"none\" cx=\"70\" cy=\"58\" rx=\"6\" ry=\"4\"/><ellipse fill=\"#ff9fb2\" stroke=\"none\" cx=\"130\" cy=\"58\" rx=\"6\" ry=\"4\"/><path fill=\"none\" d=\"M86 60 Q100 72 114 60\"/></g><g><rect fill=\"#6f8fc0\" x=\"140\" y=\"92\" width=\"52\" height=\"58\" rx=\"8\"/><rect fill=\"#9fbde0\" x=\"146\" y=\"98\" width=\"40\" height=\"46\" rx=\"5\"/><circle fill=\"#ffd45e\" cx=\"166\" cy=\"120\" r=\"9\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"166\" cy=\"120\" r=\"3\"/><path fill=\"none\" d=\"M166 120 L166 112\"/><ellipse fill=\"#f7e0a3\" cx=\"136\" cy=\"128\" rx=\"12\" ry=\"9\"/><ellipse fill=\"#6f8fc0\" cx=\"128\" cy=\"148\" rx=\"10\" ry=\"8\"/></g></g></svg>",
   "a": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path fill=\"#4aa8e8\" d=\"M52 100 C30 78 18 72 14 70 C22 88 22 100 14 130 C18 128 30 122 52 100 Z\"/><path fill=\"#5fc3f4\" d=\"M50 100 C50 62 88 48 118 52 C152 56 176 76 176 100 C176 124 152 144 118 148 C88 152 50 138 50 100 Z\"/><path fill=\"#c8efff\" stroke=\"none\" d=\"M70 132 C90 146 130 146 150 130 C140 140 95 140 70 132 Z\"/><path fill=\"#4aa8e8\" d=\"M96 54 C100 36 118 34 124 52 C116 50 104 50 96 54 Z\"/><path fill=\"#4aa8e8\" d=\"M104 146 C108 162 124 164 128 146 C120 148 112 148 104 146 Z\"/><path fill=\"#4aa8e8\" d=\"M118 100 C122 110 132 116 140 112 C136 102 126 98 118 100 Z\"/><circle fill=\"#ffffff\" cx=\"152\" cy=\"88\" r=\"12\"/><circle fill=\"#1f2a44\" cx=\"154\" cy=\"90\" r=\"6\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"156\" cy=\"87\" r=\"2\"/><circle fill=\"#ffffff\" cx=\"140\" cy=\"78\" r=\"7\"/><circle fill=\"#1f2a44\" cx=\"142\" cy=\"79\" r=\"3.5\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"143\" cy=\"77\" r=\"1.2\"/><path fill=\"none\" d=\"M158 106 C164 112 172 112 174 104\"/><ellipse fill=\"#ff8fb0\" stroke=\"none\" cx=\"150\" cy=\"110\" rx=\"7\" ry=\"5\"/><path fill=\"none\" stroke=\"#2e8fce\" d=\"M82 90 C88 96 88 104 82 110\"/><path fill=\"none\" stroke=\"#2e8fce\" d=\"M100 82 C106 90 106 102 100 112\"/><path fill=\"none\" stroke=\"#2e8fce\" d=\"M116 80 C122 88 122 100 116 110\"/></g></svg>",
   "b": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M100 58 C96 44 86 36 74 34\"/><path fill=\"#5cc85c\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M100 58 C112 42 128 38 142 40 C140 56 126 64 100 58 Z\"/><path fill=\"#e8433a\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M100 62 C82 50 56 52 42 68 C32 82 34 108 48 128 C62 148 80 166 100 168 C120 166 138 148 152 128 C166 108 168 82 158 68 C144 52 118 50 100 62 Z\"/><ellipse fill=\"#ffffff\" opacity=\"0.45\" cx=\"68\" cy=\"82\" rx=\"12\" ry=\"8\"/><circle fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"76\" cy=\"102\" r=\"10\"/><circle fill=\"#ffffff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"124\" cy=\"102\" r=\"10\"/><circle fill=\"#1f2a44\" cx=\"79\" cy=\"104\" r=\"5\"/><circle fill=\"#1f2a44\" cx=\"127\" cy=\"104\" r=\"5\"/><circle fill=\"#ffffff\" cx=\"81\" cy=\"102\" r=\"2\"/><circle fill=\"#ffffff\" cx=\"129\" cy=\"102\" r=\"2\"/><circle fill=\"#ff8a7a\" opacity=\"0.75\" cx=\"60\" cy=\"118\" r=\"8\"/><circle fill=\"#ff8a7a\" opacity=\"0.75\" cx=\"140\" cy=\"118\" r=\"8\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" d=\"M82 122 C88 136 112 136 118 122\"/></svg>",
   "c": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><polygon fill=\"#ffd93b\" points=\"100,26 114,70 160,70 123,96 137,140 100,114 63,140 77,96 40,70 86,70\"/><ellipse fill=\"#ffb02e\" cx=\"100\" cy=\"88\" rx=\"36\" ry=\"36\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"84\" cy=\"80\" r=\"6\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"116\" cy=\"80\" r=\"6\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"86\" cy=\"78\" r=\"2\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"118\" cy=\"78\" r=\"2\"/><path fill=\"none\" d=\"M 80 98 Q 100 120 120 98\"/><ellipse fill=\"#ff7c8a\" stroke=\"none\" cx=\"68\" cy=\"90\" rx=\"6\" ry=\"4\"/><ellipse fill=\"#ff7c8a\" stroke=\"none\" cx=\"132\" cy=\"90\" rx=\"6\" ry=\"4\"/><path fill=\"none\" d=\"M 100 124 Q 108 150 100 176\"/><path fill=\"#5fc96a\" d=\"M 100 148 Q 70 140 56 122 Q 80 118 100 138 Z\"/><path fill=\"#5fc96a\" d=\"M 100 160 Q 130 152 144 134 Q 120 130 100 150 Z\"/></g></svg>",
   "d": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path fill=\"#f7e7c6\" d=\"M78 118 Q74 150 72 176 Q100 186 128 176 Q126 150 122 118 Z\"/><path fill=\"#9b5de5\" d=\"M68 118 Q60 78 100 44 Q140 78 132 118 Q100 130 68 118 Z\"/><ellipse fill=\"#ffffff\" cx=\"86\" cy=\"82\" rx=\"10\" ry=\"8\"/><ellipse fill=\"#ffffff\" cx=\"112\" cy=\"74\" rx=\"9\" ry=\"7\"/><ellipse fill=\"#ffffff\" cx=\"120\" cy=\"102\" rx=\"8\" ry=\"6\"/><ellipse fill=\"#ffffff\" cx=\"78\" cy=\"106\" rx=\"7\" ry=\"6\"/><ellipse fill=\"#ffffff\" cx=\"100\" cy=\"54\" rx=\"6\" ry=\"5\"/><circle fill=\"#1f2a44\" cx=\"92\" cy=\"138\" r=\"7\"/><circle fill=\"#1f2a44\" cx=\"108\" cy=\"138\" r=\"7\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"94.5\" cy=\"135.5\" r=\"2.2\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"110.5\" cy=\"135.5\" r=\"2.2\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"4\" d=\"M92 152 Q100 160 108 152\"/><circle fill=\"#ff8fab\" stroke=\"none\" cx=\"82\" cy=\"150\" r=\"4\"/><circle fill=\"#ff8fab\" stroke=\"none\" cx=\"118\" cy=\"150\" r=\"4\"/></g></svg>",
   "e": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><path fill=\"#ff7eb3\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M95 95 C70 40, 10 30, 18 85 C22 120, 60 115, 95 105 Z\"/><path fill=\"#ff7eb3\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M105 95 C130 40, 190 30, 182 85 C178 120, 140 115, 105 105 Z\"/><path fill=\"#ffa8cf\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M95 105 C70 115, 25 130, 38 165 C50 190, 90 165, 98 125 Z\"/><path fill=\"#ffa8cf\" stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" d=\"M105 105 C130 115, 175 130, 162 165 C150 190, 110 165, 102 125 Z\"/><circle fill=\"#fff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"50\" cy=\"70\" r=\"9\"/><circle fill=\"#fff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"150\" cy=\"70\" r=\"9\"/><circle fill=\"#fff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"60\" cy=\"148\" r=\"7\"/><circle fill=\"#fff\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"140\" cy=\"148\" r=\"7\"/><ellipse fill=\"#a64ca6\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"100\" cy=\"115\" rx=\"10\" ry=\"40\"/><circle fill=\"#a64ca6\" stroke=\"#1f2a44\" stroke-width=\"4\" cx=\"100\" cy=\"72\" r=\"13\"/><circle fill=\"#1f2a44\" cx=\"94\" cy=\"72\" r=\"4\"/><circle fill=\"#1f2a44\" cx=\"106\" cy=\"72\" r=\"4\"/><circle fill=\"#fff\" cx=\"95\" cy=\"71\" r=\"1.5\"/><circle fill=\"#fff\" cx=\"107\" cy=\"71\" r=\"1.5\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" d=\"M95 62 C88 45, 78 42, 74 46\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"3\" stroke-linecap=\"round\" d=\"M105 62 C112 45, 122 42, 126 46\"/><circle fill=\"#ff7eb3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"74\" cy=\"46\" r=\"4\"/><circle fill=\"#ff7eb3\" stroke=\"#1f2a44\" stroke-width=\"3\" cx=\"126\" cy=\"46\" r=\"4\"/><path fill=\"none\" stroke=\"#1f2a44\" stroke-width=\"2.5\" stroke-linecap=\"round\" d=\"M94 80 Q100 86 106 80\"/><line stroke=\"#1f2a44\" stroke-width=\"2\" x1=\"92\" y1=\"100\" x2=\"108\" y2=\"100\"/><line stroke=\"#1f2a44\" stroke-width=\"2\" x1=\"92\" y1=\"112\" x2=\"108\" y2=\"112\"/><line stroke=\"#1f2a44\" stroke-width=\"2\" x1=\"92\" y1=\"124\" x2=\"108\" y2=\"124\"/></svg>"
  },
  "best": 0,
  "plays": 0,
  "updatedAt": 0
 },
 {
  "id": "mau-can",
  "spec": {
   "v": 1,
   "title": "Bánh bao nhân trứng",
   "kind": "can",
   "hero": {
    "name": "Cô Chuột",
    "look": "cô chuột làm bánh đội mũ đầu bếp trắng, tạp dề đỏ"
   },
   "things": [
    {
     "id": "a",
     "name": "Bánh bao",
     "look": "chiếc bánh bao trắng tròn mặt cười",
     "good": true,
     "points": 1,
     "size": 1,
     "rate": 0.8
    },
    {
     "id": "b",
     "name": "Mèo rình",
     "look": "con mèo mướp tinh nghịch đang rình",
     "good": false,
     "points": 0,
     "size": 1,
     "rate": 0.6
    }
   ],
   "brain": {
    "t": "can"
   },
   "level": 2,
   "twists": [],
   "sky": "#ffe3c2",
   "ground": "#d9a86c",
   "speed": 2,
   "lives": 3,
   "seconds": 30,
   "win": "Tìm ra bánh có trứng rồi!",
   "lose": "Chưa ra. Chia nhóm khéo hơn nha!",
   "hello": "Một cái bánh có trứng nên nặng hơn, con tìm giúp cô!",
   "more": [
    "Thêm ông mèo tham ăn",
    "Đổi bánh thành đồng xu vàng",
    "Cho trời tối có nhiều sao"
   ]
  },
  "sprites": {
   "hero": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><circle fill=\"#c9a7d8\" cx=\"58\" cy=\"52\" r=\"22\"/><circle fill=\"#c9a7d8\" cx=\"142\" cy=\"52\" r=\"22\"/><circle fill=\"#f3a6c0\" cx=\"58\" cy=\"52\" r=\"12\"/><circle fill=\"#f3a6c0\" cx=\"142\" cy=\"52\" r=\"12\"/><ellipse fill=\"#b98bc9\" cx=\"100\" cy=\"160\" rx=\"46\" ry=\"34\"/><path fill=\"#e8354a\" d=\"M64 148 q36 14 72 0 l6 30 q-42 12 -84 0 z\"/><path fill=\"none\" stroke=\"#e8354a\" stroke-width=\"6\" d=\"M84 146 l0 -22 M116 146 l0 -22\"/><ellipse fill=\"#c9a7d8\" cx=\"100\" cy=\"92\" rx=\"48\" ry=\"42\"/><ellipse fill=\"#f3a6c0\" stroke=\"none\" cx=\"70\" cy=\"104\" rx=\"9\" ry=\"6\"/><ellipse fill=\"#f3a6c0\" stroke=\"none\" cx=\"130\" cy=\"104\" rx=\"9\" ry=\"6\"/><circle fill=\"#ffffff\" cx=\"82\" cy=\"90\" r=\"10\"/><circle fill=\"#ffffff\" cx=\"118\" cy=\"90\" r=\"10\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"84\" cy=\"92\" r=\"5\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"120\" cy=\"92\" r=\"5\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"86\" cy=\"89\" r=\"2\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"122\" cy=\"89\" r=\"2\"/><ellipse fill=\"#f3a6c0\" cx=\"100\" cy=\"104\" rx=\"6\" ry=\"5\"/><path fill=\"none\" d=\"M100 109 q-6 8 -11 3 M100 109 q6 8 11 3\"/><path fill=\"none\" stroke-width=\"3\" d=\"M64 100 l-18 -4 M64 108 l-18 4 M136 100 l18 -4 M136 108 l18 4\"/><path fill=\"#ffffff\" d=\"M64 58 q-10 -34 16 -34 q4 -16 20 -16 q16 0 20 16 q26 0 16 34 z\"/><rect fill=\"#ffffff\" x=\"64\" y=\"56\" width=\"72\" height=\"16\" rx=\"6\"/><path fill=\"#c9a7d8\" d=\"M56 150 q-14 8 -6 20\"/><path fill=\"#c9a7d8\" d=\"M144 150 q14 8 6 20\"/><path fill=\"none\" stroke-width=\"5\" d=\"M146 168 q26 6 20 -16\"/><ellipse fill=\"#f3a6c0\" cx=\"78\" cy=\"192\" rx=\"14\" ry=\"8\"/><ellipse fill=\"#f3a6c0\" cx=\"122\" cy=\"192\" rx=\"14\" ry=\"8\"/><circle fill=\"#e0a95a\" cx=\"100\" cy=\"176\" r=\"14\"/><circle fill=\"#8a5a2b\" stroke=\"none\" cx=\"95\" cy=\"172\" r=\"2.5\"/><circle fill=\"#8a5a2b\" stroke=\"none\" cx=\"105\" cy=\"178\" r=\"2.5\"/><circle fill=\"#8a5a2b\" stroke=\"none\" cx=\"99\" cy=\"182\" r=\"2.5\"/></g></svg>",
   "a": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse fill=\"#ffffff\" cx=\"100\" cy=\"118\" rx=\"74\" ry=\"64\"/><path fill=\"#f4f7fb\" d=\"M60 68 Q78 52 100 50 Q122 52 140 68 Q120 60 100 60 Q80 60 60 68 Z\"/><path fill=\"#f4f7fb\" d=\"M100 50 Q96 34 100 22 Q104 34 100 50 Z\"/><path fill=\"#f4f7fb\" d=\"M84 58 Q86 40 100 32 Q90 48 88 60 Z\"/><path fill=\"#f4f7fb\" d=\"M116 58 Q114 40 100 32 Q110 48 112 60 Z\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"72\" cy=\"112\" r=\"13\"/><circle fill=\"#1f2a44\" stroke=\"none\" cx=\"128\" cy=\"112\" r=\"13\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"76\" cy=\"107\" r=\"4.5\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"132\" cy=\"107\" r=\"4.5\"/><ellipse fill=\"#ffb3c1\" stroke=\"none\" opacity=\"0.85\" cx=\"56\" cy=\"132\" rx=\"11\" ry=\"7\"/><ellipse fill=\"#ffb3c1\" stroke=\"none\" opacity=\"0.85\" cx=\"144\" cy=\"132\" rx=\"11\" ry=\"7\"/><path fill=\"none\" d=\"M84 136 Q100 156 116 136\"/><path fill=\"#e8eef6\" d=\"M60 150 Q100 166 140 150 Q126 170 100 170 Q74 170 60 150 Z\"/></g></svg>",
   "b": "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 200\"><g stroke=\"#1f2a44\" stroke-width=\"4\" stroke-linejoin=\"round\" stroke-linecap=\"round\"><path fill=\"#f2a65a\" d=\"M150 160 C175 165 188 145 178 128 C172 118 158 122 160 136\"/><path fill=\"#f2a65a\" d=\"M52 168 C40 140 58 108 92 104 C128 100 150 118 152 150 C153 165 142 172 130 172 L70 172 C60 172 55 172 52 168 Z\"/><path fill=\"none\" d=\"M92 108 C96 122 96 134 94 146\"/><path fill=\"none\" d=\"M112 104 C116 120 116 134 113 148\"/><path fill=\"none\" d=\"M132 110 C136 124 135 138 131 150\"/><ellipse fill=\"#f2a65a\" cx=\"140\" cy=\"166\" rx=\"16\" ry=\"10\"/><ellipse fill=\"#f2a65a\" cx=\"68\" cy=\"168\" rx=\"14\" ry=\"9\"/><ellipse fill=\"#f2a65a\" cx=\"70\" cy=\"86\" rx=\"42\" ry=\"36\"/><polygon fill=\"#f2a65a\" points=\"36,62 30,28 62,50\"/><polygon fill=\"#f2a65a\" points=\"104,62 110,28 78,50\"/><polygon fill=\"#f2a65a\" points=\"40,58 37,40 55,52\"/><polygon fill=\"#f2a65a\" points=\"100,58 103,40 85,52\"/><path fill=\"none\" stroke-width=\"3\" d=\"M62 60 C64 68 64 74 62 80\"/><path fill=\"none\" stroke-width=\"3\" d=\"M70 58 C72 66 72 74 70 80\"/><path fill=\"none\" stroke-width=\"3\" d=\"M78 60 C80 68 80 74 78 80\"/><ellipse fill=\"#ffffff\" cx=\"54\" cy=\"88\" rx=\"11\" ry=\"12\"/><ellipse fill=\"#ffffff\" cx=\"88\" cy=\"88\" rx=\"11\" ry=\"12\"/><ellipse fill=\"#1f2a44\" cx=\"56\" cy=\"90\" rx=\"5.5\" ry=\"7\"/><ellipse fill=\"#1f2a44\" cx=\"86\" cy=\"90\" rx=\"5.5\" ry=\"7\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"54\" cy=\"86\" r=\"2\"/><circle fill=\"#ffffff\" stroke=\"none\" cx=\"84\" cy=\"86\" r=\"2\"/><ellipse fill=\"#fff2dd\" cx=\"71\" cy=\"105\" rx=\"14\" ry=\"10\"/><polygon fill=\"#e8707a\" points=\"67,101 75,101 71,106\"/><path fill=\"none\" stroke-width=\"3\" d=\"M71 106 C68 112 62 112 60 110\"/><path fill=\"none\" stroke-width=\"3\" d=\"M71 106 C74 112 80 112 82 110\"/><line x1=\"42\" y1=\"100\" x2=\"20\" y2=\"94\"/><line x1=\"42\" y1=\"106\" x2=\"20\" y2=\"108\"/><line x1=\"100\" y1=\"100\" x2=\"122\" y2=\"94\"/><line x1=\"100\" y1=\"106\" x2=\"122\" y2=\"108\"/><ellipse fill=\"#f2a65a\" cx=\"46\" cy=\"166\" rx=\"12\" ry=\"8\"/><path fill=\"none\" stroke-width=\"3\" d=\"M34 82 C32 86 32 90 34 94\"/><path fill=\"none\" stroke-width=\"3\" d=\"M108 82 C110 86 110 90 108 94\"/></g></svg>"
  },
  "best": 0,
  "plays": 0,
  "updatedAt": 0
 }
];
