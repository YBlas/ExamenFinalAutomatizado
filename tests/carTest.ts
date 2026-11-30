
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
  // 1. CREATE AND RETRIEVE CARS (2 POINTS)
  // =====================================================

  {
    name: "Create Car",
    operation: `
      mutation CreateCar($input: CarInput!) {
        createCar(input: $input) {
          _id
          model
          brand
          year
          color
          price
        }
      }
    `,
    variables: () => ({
      input: {
        model: "Model S",
        brand: "Tesla",
        year: 2024,
        color: "Black",
        price: 79999.99
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const car = expectPath(res, "createCar");

      if (car.brand !== "Tesla") {
        throw new Error("Car brand mismatch");
      }

      if (car.model !== "Model S") {
        throw new Error("Car model mismatch");
      }

      if (car.price !== 79999.99) {
        throw new Error("Car price mismatch");
      }

      ctx.set("carId", car._id);
    },
    score: 1
  },

  {
    name: "Get All Cars",
    operation: `
      query {
        cars {
          _id
          model
          brand
          year
          color
          price
        }
      }
    `,
    assert: (res, ctx) => {
      expectNoErrors(res);

      const cars = expectPath(res, "cars");

      if (!Array.isArray(cars)) {
        throw new Error("Cars should be an array");
      }

      const found = cars.find(
        (car: any) => car._id === ctx.get("carId")
      );

      if (!found) {
        throw new Error("Created car not found in cars list");
      }
    },
    score: 0.5
  },

  {
    name: "Get Car By ID",
    operation: `
      query GetCar($id: ID!) {
        car(id: $id) {
          _id
          model
          brand
          year
          color
          price
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("carId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const car = expectPath(res, "car");

      if (car.brand !== "Tesla" || car.model !== "Model S") {
        throw new Error("Incorrect car returned");
      }
    },
    score: 0.5
  },

  // =====================================================
  // 2. CREATE AND RETRIEVE DEALERS (2 POINTS)
  // =====================================================

  {
    name: "Create Dealer",
    operation: `
      mutation CreateDealer($input: DealerInput!) {
        createDealer(input: $input) {
          _id
          name
          location
          cars {
            _id
          }
        }
      }
    `,
    variables: () => ({
      input: {
        name: "Super Cars",
        location: "Madrid"
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "createDealer");

      if (dealer.name !== "Super Cars") {
        throw new Error("Dealer name mismatch");
      }

      if (dealer.location !== "Madrid") {
        throw new Error("Dealer location mismatch");
      }

      ctx.set("dealerId", dealer._id);
    },
    score: 1
  },

  {
    name: "Get All Dealers",
    operation: `
      query {
        dealers {
          _id
          name
          location
        }
      }
    `,
    assert: (res, ctx) => {
      expectNoErrors(res);

      const dealers = expectPath(res, "dealers");

      if (!Array.isArray(dealers)) {
        throw new Error("Dealers should be an array");
      }

      const found = dealers.find(
        (dealer: any) => dealer._id === ctx.get("dealerId")
      );

      if (!found) {
        throw new Error("Created dealer not found in dealers list");
      }
    },
    score: 0.5
  },

  {
    name: "Get Dealer By ID",
    operation: `
      query GetDealer($id: ID!) {
        dealer(id: $id) {
          _id
          name
          location
          cars {
            _id
            model
            brand
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("dealerId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "dealer");

      if (dealer.name !== "Super Cars") {
        throw new Error("Incorrect dealer returned");
      }
    },
    score: 0.5
  },

  // =====================================================
  // 3. CHANGE CAR AND DEALER (2 POINTS)
  // =====================================================

  {
    name: "Change Car",
    operation: `
      mutation ChangeCar($id: ID!, $input: CarChangeInput!) {
        changeCar(id: $id, input: $input) {
          _id
          model
          brand
          year
          color
          price
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("carId"),
      input: {
        model: "Model 3",
        color: "White",
        price: 49999
      }
    }),
    assert: (res) => {
      expectNoErrors(res);

      const car = expectPath(res, "changeCar");

      if (car.model !== "Model 3") {
        throw new Error("Car model was not updated");
      }

      if (car.color !== "White") {
        throw new Error("Car color was not updated");
      }

      if (car.price !== 49999) {
        throw new Error("Car price was not updated");
      }

      if (car.brand !== "Tesla") {
        throw new Error("Unmodified car fields were changed");
      }
    },
    score: 1
  },

  {
    name: "Change Dealer",
    operation: `
      mutation ChangeDealer($id: ID!, $input: DealerChangeInput!) {
        changeDealer(id: $id, input: $input) {
          _id
          name
          location
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("dealerId"),
      input: {
        name: "Premium Cars",
        location: "Barcelona"
      }
    }),
    assert: (res) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "changeDealer");

      if (dealer.name !== "Premium Cars") {
        throw new Error("Dealer name was not updated");
      }

      if (dealer.location !== "Barcelona") {
        throw new Error("Dealer location was not updated");
      }
    },
    score: 1
  },

  // =====================================================
  // 4. ADD CAR TO DEALER (1.5 POINTS)
  // =====================================================

  {
    name: "Add Car To Dealer",
    operation: `
      mutation AddCarToDealer($dealerId: ID!, $carId: ID!) {
        addCarToDealer(dealerId: $dealerId, carId: $carId) {
          _id
          name
          cars {
            _id
            model
            brand
          }
        }
      }
    `,
    variables: (ctx) => ({
      dealerId: ctx.get("dealerId"),
      carId: ctx.get("carId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "addCarToDealer");

      const found = dealer.cars.find(
        (car: any) => car.model === "Model 3"
      );

      if (!found) {
        throw new Error("Car was not added to dealer");
      }
    },
    score: 1
  },

  {
    name: "Verify Car Belongs To Dealer",
    operation: `
      query GetDealer($id: ID!) {
        dealer(id: $id) {
          _id
          cars {
            _id
            model
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("dealerId")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "dealer");

      const found = dealer.cars.find(
        (car: any) => car._id === ctx.get("carId")
      );

      if (!found) {
        throw new Error("Dealer-car relationship was not persisted");
      }
    },
    score: 0.5
  },

  // =====================================================
  // 5. DELETE CAR FROM DEALER (1 POINT)
  // =====================================================

  {
    name: "Delete Car From Dealer",
    operation: `
      mutation DeleteCarFromDealer($dealerId: ID!, $carId: ID!) {
        deleteCarFromDealer(dealerId: $dealerId, carId: $carId) {
          _id
          cars {
            _id
          }
        }
      }
    `,
    variables: (ctx) => ({
      dealerId: ctx.get("dealerId"),
      carId: ctx.get("carId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "deleteCarFromDealer");

      const found = dealer.cars.find(
        (car: any) => car._id === ctx.get("carId")
      );

      if (found) {
        throw new Error("Car was not removed from dealer");
      }
    },
    score: 0.75
  },

  {
    name: "Verify Car Relationship Was Deleted",
    operation: `
      query GetDealer($id: ID!) {
        dealer(id: $id) {
          cars {
            _id
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("dealerId")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "dealer");

      if (dealer.cars.some(
        (car: any) => car._id === ctx.get("carId")
      )) {
        throw new Error("Car relationship still exists");
      }
    },
    score: 0.25
  },

  // =====================================================
  // 6. DELETE DEALER (1 POINT)
  // =====================================================

  {
    name: "Delete Dealer",
    operation: `
      mutation DeleteDealer($id: ID!) {
        deleteDealer(id: $id) {
          _id
          name
          location
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("dealerId")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "deleteDealer");

      if (dealer._id !== ctx.get("dealerId")) {
        throw new Error("Incorrect dealer deleted");
      }
    },
    score: 0.75
  },

  {
    name: "Verify Dealer Was Deleted",
    operation: `
      query GetDealer($id: ID!) {
        dealer(id: $id) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("dealerId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const dealer = expectPath(res, "dealer");

      if (dealer !== null) {
        throw new Error("Dealer still exists after deletion");
      }
    },
    score: 0.25
  },

  // =====================================================
  // 7. GRAPHQL INPUT VALIDATION (0.5 POINTS)
  // =====================================================

  {
    name: "Reject Car Creation With Missing Required Field",
    operation: `
      mutation CreateCar($input: CarInput!) {
        createCar(input: $input) {
          _id
        }
      }
    `,
    variables: () => ({
      input: {
        model: "Invalid Car",
        brand: "Invalid Brand",
        year: 2024,
        color: "Red"
        // Missing required price
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error("GraphQL accepted an input with a missing required field");
      }
    },
    score: 0.5
  }
];

// =====================================================
// RUN SCENARIO WITH SCORING
// =====================================================

runScenario({ url: API_URL, steps, ctx });
