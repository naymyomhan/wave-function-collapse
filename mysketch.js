let sprites = [];
let cell_grids = [];
const grid_size = 10;

// edges format = [top, right, down, left]
const sprite_data = [
    {
        graphic: "sprites/blank.png",
        edges: [0, 0, 0, 0]
    },
    {
        graphic: "sprites/up.png",
        edges: [1, 1, 0, 1]
    },
    {
        graphic: "sprites/down.png",
        edges: [0, 1, 1, 1]
    },
    {
        graphic: "sprites/left.png",
        edges: [1, 0, 1, 1]
    },
    {
        graphic: "sprites/right.png",
        edges: [1, 1, 1, 0]
    },
    {
        graphic: "sprites/left_top.png",
        edges: [1, 0, 0, 1]
    }
];

// unity awake() လိုမျိုး
function preload() {
    for (let data of sprite_data) {
        sprites.push({
            graphic: loadImage(data.graphic),
            edges: data.edges,
        });
    }
}

// unity start() လိုမျိုး
function setup() {
    createCanvas(800, 800);

    // gird size ရှိသလောက် cell တွေဆွဲမယ်
    // grid size က 10 ဆိုတော့ 10 x 10 = 100 cell ဖြစ်မယ်
    for (let i = 0; i < grid_size * grid_size; i++) {
        cell_grids[i] = {
            is_collapsed: false, // collapse မဖြစ်သေး
            options: [0, 1, 2, 3, 4, 5] // စစချင်းမှာ အကုန်ဖြစ်နိုင်တယ်
        }
    }
}

// unity မှာ update() နဲ့တူ
function draw() {
    background(50);
    randerGrid();

    // collapse မဖြစ်သေးတဲ့ cell တွေရှာ
    let uncollapsed_cell_grids = cell_grids.filter(cell_grid => !cell_grid.is_collapsed);

    // collapse မဖြစ်သေးတဲ့ cell မရှိတော့ဘူးဆိုရင် ရပ်လိုက်တော့
    if (uncollapsed_cell_grids.length === 0) {
        console.log("Done");
        noLoop();
        return;
    }

    // WFC မှာတော့ ဒါကို Entropy (အင်ထရိုပီး)လို့ခေါ်တယ် | Entropy = မသေချာမှု (Uncertainty) / မခန့်မှန်းနိုင်မှု အဆင့်
    uncollapsed_cell_grids.sort((a, b) => a.options.length - b.options.length); //collapse ဖြစ်စရာ option အနည်းဆုံး အကွက်တွေကိုရှာဖို့ 
    let lowest_entropy_value = uncollapsed_cell_grids[0].options.length; //အဲ့အကွက်တွေရဲ့ option legnth က အနည်းဆုံး entropy ပဲ
    let lowest_entropy_cell_grids = uncollapsed_cell_grids.filter(cell_grid => cell_grid.options.length == lowest_entropy_value); // အဲ့တော့ entropy အနည်းဆုံး cell တွေကိုယူလို့ရပြီ

    // lowest_entropy_cell_grids ထဲက randeom တစ်ခုကိုရွေး
    let random_cell_grid = random(lowest_entropy_cell_grids);
    random_cell_grid.is_collapsed = true;
    let random_option = random(random_cell_grid.options);
    random_cell_grid.options = [random_option];

    // တစ်ခြား cell grid တွေရဲ့ option တွေကို update ပြန်လုပ်ဖို့လိုပြီ
    updateCellGridsOptions();

    // noLoop();
}

function randerGrid() {
    // ဒါက cell_grid တစ်ခုရဲ့ size ကိုတွက်ထုတ်တာ
    // width နဲ့ height ဆိုတာက canvas ရဲ့ size
    let w = width / grid_size;
    let h = height / grid_size;

    for (let y = 0; y < grid_size; y++) {
        for (let x = 0; x < grid_size; x++) {
            let index = x + y * grid_size;
            let cell_grid = cell_grids[index];

            if (cell_grid.is_collapsed) {

                // random option
                let random_index = floor(random(cell_grid.options.length));
                let sprite_index = cell_grid.options[random_index];

                // first option
                // let sprite_index = cell_grid.options[0];

                image(sprites[sprite_index].graphic, x * w, y * h, w, h);
            } else {
                noFill();
                stroke(70);
                rect(x * w, y * h, w, h);
            }
        }
    }
}

// အနားက အကွက်တွေကို စစ်ဆေးပြီး အဲ့အကွက်တွေရဲ့ option တွေကို update လုပ်
function updateCellGridsOptions() {
    // grid cell အကုန် loop မယ် ( grid ဆွဲတဲ့နေရာနဲ့ တူတူပဲ )
    for (let y = 0; y < grid_size; y++) {
        for (let x = 0; x < grid_size; x++) {
            let index = x + y * grid_size;
            let cell_grid = cell_grids[index];

            if (cell_grid.is_collapsed) continue;

            // check top, right, down, left

            // up
            if (y > 0) {
                let neighbor = cell_grids[x + (y - 1) * grid_size];
                cell_grid.options = cell_grid.options.filter(
                    option_index => isMatch(option_index, neighbor, 0)
                );
            }

            // right
            if (x < grid_size - 1) {
                let neighbor = cell_grids[(x + 1) + y * grid_size];
                cell_grid.options = cell_grid.options.filter(
                    option_index => isMatch(option_index, neighbor, 1)
                );
            }

            // down
            if (y < grid_size - 1) {
                let neighbor = cell_grids[x + (y + 1) * grid_size];
                cell_grid.options = cell_grid.options.filter(
                    option_index => isMatch(option_index, neighbor, 2)
                );
            }

            // left
            if (x > 0) {
                let neighbor = cell_grids[(x - 1) + y * grid_size];
                cell_grid.options = cell_grid.options.filter(
                    option_index => isMatch(option_index, neighbor, 3)
                );
            }
        }
    }
}

function isMatch(option_index, neighbor_cell, direction) {
    // neighbor cell က collapse ဖြစ်ပြီးသားဆိုမှာဆက်စစ်မယ်
    if (!neighbor_cell.is_collapsed) return true;

    let my_edges = sprites[option_index].edges;
    let neighbor_edges = sprites[neighbor_cell.options[0]].edges; // collapse ဖြစ်ပြီးသားဆိုတော့ option တစ်ခုပဲရှိတော့မှာ

    if (direction === 0) return my_edges[0] === neighbor_edges[2];
    if (direction === 1) return my_edges[1] === neighbor_edges[3];
    if (direction === 2) return my_edges[2] === neighbor_edges[0];
    if (direction === 3) return my_edges[3] === neighbor_edges[1];
}


