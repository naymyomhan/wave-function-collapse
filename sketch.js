// --- ၁။ အခြေခံ သတ်မှတ်ချက်များ ---
let tiles = [];        // ပုံစံများ (Up, Down, etc.) သိမ်းမည့်နေရာ
let gridCells = [];    // ဇယားကွက်ထဲက အကွက်တစ်ခုချင်းစီကို သိမ်းမည့်နေရာ
const GRID_DIM = 10;   // ဇယားကွက် အကျယ်အဝန်း (၁၀ x ၁၀)

// Tiles တခုချင်းစီရဲ့ အနားသတ် Rule များ [အပေါ်၊ ညာ၊ အောက်၊ ဘယ်]
// 0: အဖြူ (လမ်းမရှိ)၊ 1: အမည်း (လမ်းရှိ)
const TILE_RULES = [
    { name: "blank", edges: [0, 0, 0, 0] },
    { name: "up", edges: [1, 1, 0, 1] },
    { name: "down", edges: [0, 1, 1, 1] },
    { name: "left", edges: [1, 0, 1, 1] },
    { name: "right", edges: [1, 1, 1, 0] }
];

function preload() {
    // ပုံများကို Load လုပ်ပြီး Tiles အဖြစ် သိမ်းဆည်းခြင်း
    for (let data of TILE_RULES) {
        tiles.push({
            img: loadImage(`tiles/${data.name}.png`),
            edges: data.edges
        });
    }
}

function setup() {
    createCanvas(600, 600);

    // ဇယားကွက်ကို စတင် တည်ဆောက်ခြင်း
    for (let i = 0; i < GRID_DIM * GRID_DIM; i++) {
        gridCells[i] = {
            isCollapsed: false,             // ပုံရွေးပြီးပြီလား?
            possibleOptions: [0, 1, 2, 3, 4] // ဖြစ်နိုင်ခြေရှိသော Tile အညွှန်းကိန်းများ (Index)
        };
    }
}

function draw() {
    background(50);
    displayGrid();

    // ၁။ ပုံမရွေးရသေးသော အကွက်များကို ရှာခြင်း
    let uncollapsedCells = gridCells.filter(cell => !cell.isCollapsed);

    // အကွက်အားလုံး ပြည့်သွားလျှင် ရပ်မည်
    if (uncollapsedCells.length === 0) {
        noLoop();
        return;
    }

    // ၂။ Entropy အနည်းဆုံး (ရွေးချယ်စရာ အနည်းဆုံး) အကွက်ကို ရှာခြင်း
    uncollapsedCells.sort((a, b) => a.possibleOptions.length - b.possibleOptions.length);
    let minEntropyValue = uncollapsedCells[0].possibleOptions.length;
    let candidates = uncollapsedCells.filter(cell => cell.possibleOptions.length === minEntropyValue);

    // ၃။ ထိုအကွက်များထဲမှ တစ်ကွက်ကို ကျပန်းရွေးပြီး Collapse လုပ်ခြင်း (ပုံတစ်ပုံတည်း ဖြစ်အောင်လုပ်ခြင်း)
    let pickedCell = random(candidates);
    pickedCell.isCollapsed = true;
    let finalPick = random(pickedCell.possibleOptions);
    pickedCell.possibleOptions = [finalPick];

    // ၄။ ဘေးပတ်ပတ်လည်ရှိ အကွက်များကို သတင်းပေးပြီး ၎င်းတို့၏ ဖြစ်နိုင်ခြေများကို လျှော့ချခြင်း
    refinePossibilities();
}

// ဇယားကွက်ကို မျက်နှာပြင်ပေါ်တွင် ဆွဲပြခြင်း
function displayGrid() {
    let w = width / GRID_DIM;
    let h = height / GRID_DIM;

    for (let y = 0; y < GRID_DIM; y++) {
        for (let x = 0; x < GRID_DIM; x++) {
            let cell = gridCells[x + y * GRID_DIM];
            if (cell.isCollapsed) {

                //my-code
                let randomIndex = floor(random(cell.possibleOptions.length));
                let tileIndex = cell.possibleOptions[randomIndex];
                // my-code end
            
                // let tileIndex = cell.possibleOptions[0];
                image(tiles[tileIndex].img, x * w, y * h, w, h);
            } else {
                noFill();
                stroke(100);
                rect(x * w, y * h, w, h);
            }
        }
    }
}

// အနီးနားကွက်များကို စစ်ဆေးပြီး Rule နှင့် မညီသော Options များကို ဖယ်ထုတ်ခြင်း
function refinePossibilities() {
    for (let y = 0; y < GRID_DIM; y++) {
        for (let x = 0; x < GRID_DIM; x++) {
            let currentIndex = x + y * GRID_DIM;
            let currentCell = gridCells[currentIndex];

            if (currentCell.isCollapsed) continue; // ပုံရွေးပြီးသားဆို ကျော်သွားမယ်

            // အပေါ်၊ ညာ၊ အောက်၊ ဘယ် ဘက်များကို စစ်ဆေးခြင်း

            // အပေါ်ကွက် (Up)
            if (y > 0) {
                let neighbor = gridCells[x + (y - 1) * GRID_DIM];
                currentCell.possibleOptions = currentCell.possibleOptions.filter(optIdx =>
                    isMatch(optIdx, neighbor, 0)); // 0 = အပေါ်အနား
            }
            // ညာကွက် (Right)
            if (x < GRID_DIM - 1) {
                let neighbor = gridCells[(x + 1) + y * GRID_DIM];
                currentCell.possibleOptions = currentCell.possibleOptions.filter(optIdx =>
                    isMatch(optIdx, neighbor, 1)); // 1 = ညာဘက်အနား
            }
            // အောက်ကွက် (Down)
            if (y < GRID_DIM - 1) {
                let neighbor = gridCells[x + (y + 1) * GRID_DIM];
                currentCell.possibleOptions = currentCell.possibleOptions.filter(optIdx =>
                    isMatch(optIdx, neighbor, 2)); // 2 = အောက်ခြေအနား
            }
            // ဘယ်ကွက် (Left)
            if (x > 0) {
                let neighbor = gridCells[(x - 1) + y * GRID_DIM];
                currentCell.possibleOptions = currentCell.possibleOptions.filter(optIdx =>
                    isMatch(optIdx, neighbor, 3)); // 3 = ဘယ်ဘက်အနား
            }
        }
    }
}

// အကွက်နှစ်ခု၏ အနားသတ်များ ကိုက်ညီမှု ရှိမရှိ စစ်ဆေးသော Logic
function isMatch(myOptionIdx, neighborCell, direction) {
    // အနီးနားကွက်က ပုံမရွေးရသေးရင် ဘာမဆို ကပ်လို့ရသေးတယ်လို့ ယူဆမယ်
    if (!neighborCell.isCollapsed) return true;

    let myEdges = tiles[myOptionIdx].edges;
    let neighborEdges = tiles[neighborCell.possibleOptions[0]].edges;

    // Connection Logic:
    // အပေါ်အနား စစ်လျှင်: ငါ့ရဲ့ Top သည် Neighbor ရဲ့ Bottom နှင့် တူရမည်
    if (direction === 0) return myEdges[0] === neighborEdges[2];
    // ညာဘက်အနား စစ်လျှင်: ငါ့ရဲ့ Right သည် Neighbor ရဲ့ Left နှင့် တူရမည်
    if (direction === 1) return myEdges[1] === neighborEdges[3];
    // အောက်ဘက်အနား စစ်လျှင်: ငါ့ရဲ့ Bottom သည် Neighbor ရဲ့ Top နှင့် တူရမည်
    if (direction === 2) return myEdges[2] === neighborEdges[0];
    // ဘယ်ဘက်အနား စစ်လျှင်: ငါ့ရဲ့ Left သည် Neighbor ရဲ့ Right နှင့် တူရမည်
    if (direction === 3) return myEdges[3] === neighborEdges[1];
}