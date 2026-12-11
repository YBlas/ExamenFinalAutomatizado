
import {
  TestContext,
  Step,
  runScenario,
  expectNoErrors,
  expectPath
} from "../src";

const API_URL = "http://localhost:4000/graphql";
const ctx = new TestContext();

const steps: Step[] = [

  // =====================================================
  // 1. CREATE AND RETRIEVE CLOTHING (2 POINTS)
  // =====================================================

  {
    name: "Create Clothing",
    operation: `
      mutation CreateClothing($clothingInput: ClothingInput!) {
        createClothing(clothingInput: $clothingInput) {
          _id
          name
          size
          color
          price
        }
      }
    `,
    variables: () => ({
      clothingInput: {
        name: "T-Shirt",
        size: "M",
        color: "Black",
        price: 29.99
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const clothing = expectPath(res, "createClothing");

      if (clothing.name !== "T-Shirt") {
        throw new Error("Clothing name mismatch");
      }

      if (clothing.size !== "M") {
        throw new Error("Clothing size mismatch");
      }

      if (clothing.color !== "Black") {
        throw new Error("Clothing color mismatch");
      }

      if (clothing.price !== 29.99) {
        throw new Error("Clothing price mismatch");
      }

      ctx.set("clothingId", clothing._id);
    },
    score: 1
  },

  {
    name: "Get All Clothes",
    operation: `
      query {
        getClothes {
          _id
          name
          size
          color
          price
        }
      }
    `,
    assert: (res, ctx) => {
      expectNoErrors(res);

      const clothes = expectPath(res, "getClothes");

      if (!Array.isArray(clothes)) {
        throw new Error("Clothes should be an array");
      }

      const found = clothes.find(
        (clothing: any) => clothing._id === ctx.get("clothingId")
      );

      if (!found) {
        throw new Error("Created clothing not found in clothes list");
      }
    },
    score: 0.5
  },

  {
    name: "Get Clothing By ID",
    operation: `
      query GetClothing($id: ID!) {
        getClothingById(id: $id) {
          _id
          name
          size
          color
          price
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("clothingId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const clothing = expectPath(res, "getClothingById");

      if (clothing.name !== "T-Shirt" || clothing.size !== "M") {
        throw new Error("Incorrect clothing returned");
      }
    },
    score: 0.5
  },

  // =====================================================
  // 2. CREATE AND RETRIEVE STORES (2 POINTS)
  // =====================================================

  {
    name: "Create Store",
    operation: `
      mutation CreateStore($storeInput: StoreInput!) {
        createStore(storeInput: $storeInput) {
          _id
          name
          location
          clothing {
            _id
          }
        }
      }
    `,
    variables: () => ({
      storeInput: {
        name: "Fashion Store",
        location: "Madrid"
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const store = expectPath(res, "createStore");

      if (store.name !== "Fashion Store") {
        throw new Error("Store name mismatch");
      }

      if (store.location !== "Madrid") {
        throw new Error("Store location mismatch");
      }

      ctx.set("storeId", store._id);
    },
    score: 1
  },

  {
    name: "Get All Stores",
    operation: `
      query {
        getStores {
          _id
          name
          location
        }
      }
    `,
    assert: (res, ctx) => {
      expectNoErrors(res);

      const stores = expectPath(res, "getStores");

      if (!Array.isArray(stores)) {
        throw new Error("Stores should be an array");
      }

      const found = stores.find(
        (store: any) => store._id === ctx.get("storeId")
      );

      if (!found) {
        throw new Error("Created store not found in stores list");
      }
    },
    score: 0.5
  },

  {
    name: "Get Store By ID",
    operation: `
      query GetStore($id: ID!) {
        getStoreById(id: $id) {
          _id
          name
          location
          clothing {
            _id
            name
            size
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("storeId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const store = expectPath(res, "getStoreById");

      if (store.name !== "Fashion Store") {
        throw new Error("Incorrect store returned");
      }
    },
    score: 0.5
  },

  // =====================================================
  // 3. UPDATE CLOTHING AND STORE (2 POINTS)
  // =====================================================

  {
    name: "Update Clothing",
    operation: `
      mutation UpdateClothing($id: ID!, $clothingPatch: ClothingPatch!) {
        updateClothing(id: $id, clothingPatch: $clothingPatch) {
          _id
          name
          size
          color
          price
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("clothingId"),
      clothingPatch: {
        name: "Premium T-Shirt",
        size: "L",
        color: "White",
        price: 39.99
      }
    }),
    assert: (res) => {
      expectNoErrors(res);

      const clothing = expectPath(res, "updateClothing");

      if (clothing.name !== "Premium T-Shirt") {
        throw new Error("Clothing name was not updated");
      }

      if (clothing.size !== "L") {
        throw new Error("Clothing size was not updated");
      }

      if (clothing.color !== "White") {
        throw new Error("Clothing color was not updated");
      }

      if (clothing.price !== 39.99) {
        throw new Error("Clothing price was not updated");
      }
    },
    score: 1
  },

  {
    name: "Update Store",
    operation: `
      mutation UpdateStore($id: ID!, $storePatch: StorePatch!) {
        updateStore(id: $id, storePatch: $storePatch) {
          _id
          name
          location
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("storeId"),
      storePatch: {
        name: "Premium Fashion",
        location: "Barcelona"
      }
    }),
    assert: (res) => {
      expectNoErrors(res);

      const store = expectPath(res, "updateStore");

      if (store.name !== "Premium Fashion") {
        throw new Error("Store name was not updated");
      }

      if (store.location !== "Barcelona") {
        throw new Error("Store location was not updated");
      }
    },
    score: 1
  },

  // =====================================================
  // 4. ADD CLOTHING TO STORE (1.5 POINTS)
  // =====================================================

  {
    name: "Add Clothing To Store",
    operation: `
      mutation AddClothingToStore($storeId: ID!, $clothingId: ID!) {
        addClothingToStore(storeId: $storeId, clothingId: $clothingId) {
          _id
          name
          clothing {
            _id
            name
            size
          }
        }
      }
    `,
    variables: (ctx) => ({
      storeId: ctx.get("storeId"),
      clothingId: ctx.get("clothingId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const store = expectPath(res, "addClothingToStore");

      const found = store.clothing.find(
        (clothing: any) => clothing.name === "Premium T-Shirt"
      );

      if (!found) {
        throw new Error("Clothing was not added to store");
      }
    },
    score: 1
  },

  {
    name: "Verify Clothing Belongs To Store",
    operation: `
      query GetStore($id: ID!) {
        getStoreById(id: $id) {
          _id
          clothing {
            _id
            name
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("storeId")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const store = expectPath(res, "getStoreById");

      const found = store.clothing.find(
        (clothing: any) => clothing._id === ctx.get("clothingId")
      );

      if (!found) {
        throw new Error("Store-clothing relationship was not persisted");
      }
    },
    score: 0.5
  },

  // =====================================================
  // 5. REMOVE CLOTHING FROM STORE (1 POINT)
  // =====================================================

  {
    name: "Remove Clothing From Store",
    operation: `
      mutation RemoveClothingFromStore($storeId: ID!, $clothingId: ID!) {
        removeClothingFromStore(storeId: $storeId, clothingId: $clothingId) {
          _id
          clothing {
            _id
          }
        }
      }
    `,
    variables: (ctx) => ({
      storeId: ctx.get("storeId"),
      clothingId: ctx.get("clothingId")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const store = expectPath(res, "removeClothingFromStore");

      const found = store.clothing.find(
        (clothing: any) => clothing._id === ctx.get("clothingId")
      );

      if (found) {
        throw new Error("Clothing was not removed from store");
      }
    },
    score: 0.75
  },

  {
    name: "Verify Clothing Relationship Was Deleted",
    operation: `
      query GetStore($id: ID!) {
        getStoreById(id: $id) {
          clothing {
            _id
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("storeId")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const store = expectPath(res, "getStoreById");

      if (store.clothing.some(
        (clothing: any) => clothing._id === ctx.get("clothingId")
      )) {
        throw new Error("Clothing relationship still exists");
      }
    },
    score: 0.25
  },

  // =====================================================
  // 6. DELETE STORE (1 POINT)
  // =====================================================

  {
    name: "Delete Store",
    operation: `
      mutation DeleteStore($id: ID!) {
        deleteStore(id: $id)
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("storeId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const deleted = expectPath(res, "deleteStore");

      if (deleted !== true) {
        throw new Error("Store was not deleted successfully");
      }
    },
    score: 0.75
  },

  {
    name: "Verify Store Was Deleted",
    operation: `
      query GetStore($id: ID!) {
        getStoreById(id: $id) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("storeId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const store = expectPath(res, "getStoreById");

      if (store !== null) {
        throw new Error("Store still exists after deletion");
      }
    },
    score: 0.25
  },

  // =====================================================
  // 7. GRAPHQL INPUT VALIDATION (0.5 POINTS)
  // =====================================================

  {
    name: "Reject Clothing Creation With Missing Required Field",
    operation: `
      mutation CreateClothing($clothingInput: ClothingInput!) {
        createClothing(clothingInput: $clothingInput) {
          _id
        }
      }
    `,
    variables: () => ({
      clothingInput: {
        name: "Invalid Clothing",
        size: "M",
        color: "Red"
        // Missing required price
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error(
          "GraphQL accepted an input with a missing required field"
        );
      }
    },
    score: 0.5
  }
];

// =====================================================
// RUN SCENARIO WITH SCORING
// =====================================================

runScenario({ url: API_URL, steps, ctx });
