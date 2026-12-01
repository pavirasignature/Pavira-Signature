const assert = require("assert");
const Module = require("module");

const userModulePath = require.resolve("../models/User");
const supabaseModulePath = require.resolve("../utils/supabase");
const cartControllerPath = require.resolve("../controllers/cartController");
const originalUserModule = require.cache[userModulePath];
const originalSupabaseModule = require.cache[supabaseModulePath];

let createdUser;
const userStub = {
  findOne: async () => null,
  create: async (payload) => {
    createdUser = payload;
    return { _id: "guest-cart-user", cart: [] };
  }
};

function mockModule(filename, exports) {
  const mockedModule = new Module(filename, module);
  mockedModule.filename = filename;
  mockedModule.loaded = true;
  mockedModule.exports = exports;
  require.cache[filename] = mockedModule;
}

async function runTest() {
  mockModule(userModulePath, userStub);
  mockModule(supabaseModulePath, { supabase: {} });

  try {
    const { getCart } = require("../controllers/cartController");
    const response = {
      statusCode: null,
      body: null,
      status(statusCode) {
        this.statusCode = statusCode;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      }
    };

    await getCart({ headers: { "x-session-id": "guest-session" } }, response);

    assert.strictEqual(createdUser.role, "customer");
    assert.strictEqual(response.statusCode, 200);
    assert.deepStrictEqual(response.body, { success: true, cart: [] });
    console.log("Guest cart role test passed.");
  } finally {
    delete require.cache[cartControllerPath];
    if (originalUserModule) require.cache[userModulePath] = originalUserModule;
    else delete require.cache[userModulePath];
    if (originalSupabaseModule) require.cache[supabaseModulePath] = originalSupabaseModule;
    else delete require.cache[supabaseModulePath];
  }
}

runTest().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
