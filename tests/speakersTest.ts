
import {
  TestContext,
  Step,
  runScenario,
  expectNoErrors,
  expectPath
} from "../src";

const API_URL = "http://localhost:4000/graphql";
const ctx = new TestContext();

// =====================================================
// HELPERS
// =====================================================

const createSpeaker = (
  numberOfDrivers: number,
  kind: "fullRange" | "subwoofer" | "surround",
  price: number = 299.99
) => ({
  numberOfDrivers,
  supportedWatts: 200,
  recommendedWatts: 100,
  minimumFrequency: 30,
  maximumFrequency: 20000,
  kind,
  price
});

// =====================================================
// TEST STEPS
// =====================================================

const steps: Step[] = [

  // =====================================================
  // 1. CREATE AND RETRIEVE SPEAKERS (2.0833 POINTS)
  // =====================================================

  {
    name: "Create Full Range Speaker",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
          numberOfDrivers
          supportedWatts
          recommendedWatts
          minimumFrequency
          maximumFrequency
          kind
          price
        }
      }
    `,
    variables: () => ({
      input: createSpeaker(2, "fullRange")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "createSpeaker");

      if (speaker.kind !== "fullRange") {
        throw new Error("Speaker kind mismatch");
      }

      if (speaker.numberOfDrivers !== 2) {
        throw new Error("Number of drivers mismatch");
      }

      ctx.set("fullRange1", speaker._id);
    },
    score: 0.4166666667
  },

  {
    name: "Create Second Full Range Speaker",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
          kind
        }
      }
    `,
    variables: () => ({
      input: createSpeaker(2, "fullRange")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "createSpeaker");
      ctx.set("fullRange2", speaker._id);
    },
    score: 0.2083333333
  },

  {
    name: "Create Third Full Range Speaker",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
          kind
        }
      }
    `,
    variables: () => ({
      input: createSpeaker(3, "fullRange")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "createSpeaker");
      ctx.set("fullRange3", speaker._id);
    },
    score: 0.2083333333
  },

  {
    name: "Create Fourth Full Range Speaker",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
          kind
        }
      }
    `,
    variables: () => ({
      input: createSpeaker(2, "fullRange")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "createSpeaker");
      ctx.set("fullRange4", speaker._id);
    },
    score: 0.2083333333
  },

  {
    name: "Create Fifth Full Range Speaker",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
          kind
        }
      }
    `,
    variables: () => ({
      input: createSpeaker(2, "fullRange")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "createSpeaker");
      ctx.set("fullRange5", speaker._id);
    },
    score: 0.2083333333
  },

  {
    name: "Create First Surround Speaker",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
          kind
        }
      }
    `,
    variables: () => ({
      input: createSpeaker(1, "surround")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "createSpeaker");
      ctx.set("surround1", speaker._id);
    },
    score: 0.2083333333
  },

  {
    name: "Create Second Surround Speaker",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
          kind
        }
      }
    `,
    variables: () => ({
      input: createSpeaker(1, "surround")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "createSpeaker");
      ctx.set("surround2", speaker._id);
    },
    score: 0.2083333333
  },

  {
    name: "Create Subwoofer Speaker",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
          kind
        }
      }
    `,
    variables: () => ({
      input: createSpeaker(1, "subwoofer")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "createSpeaker");
      ctx.set("subwoofer1", speaker._id);
    },
    score: 0.2083333333
  },

  {
    name: "Get All Speakers",
    operation: `
      query {
        getSpeakers {
          _id
          numberOfDrivers
          supportedWatts
          recommendedWatts
          minimumFrequency
          maximumFrequency
          kind
          price
        }
      }
    `,
    assert: (res, ctx) => {
      expectNoErrors(res);

      const speakers = expectPath(res, "getSpeakers");

      if (!Array.isArray(speakers)) {
        throw new Error("Speakers should be an array");
      }

      const expectedIds = [
        ctx.get("fullRange1"),
        ctx.get("fullRange2"),
        ctx.get("fullRange3"),
        ctx.get("fullRange4"),
        ctx.get("fullRange5"),
        ctx.get("surround1"),
        ctx.get("surround2"),
        ctx.get("subwoofer1")
      ];

      for (const id of expectedIds) {
        if (!speakers.some((speaker: any) => speaker._id === id)) {
          throw new Error("Created speaker not found in speakers list");
        }
      }
    },
    score: 0.4166666667
  },

  {
    name: "Get Speaker By ID",
    operation: `
      query GetSpeaker($id: ID!) {
        getSpeakerById(id: $id) {
          _id
          numberOfDrivers
          kind
          price
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("fullRange1")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "getSpeakerById");

      if (speaker.kind !== "fullRange" || speaker.numberOfDrivers !== 2) {
        throw new Error("Incorrect speaker returned");
      }
    },
    score: 0.4166666667
  },

  // =====================================================
  // 2. UPDATE SPEAKER (0.8333 POINTS)
  // =====================================================

  {
    name: "Update Speaker",
    operation: `
      mutation UpdateSpeaker($id: ID!, $patch: SpeakerPatch!) {
        updateSpeaker(id: $id, patch: $patch) {
          _id
          numberOfDrivers
          supportedWatts
          recommendedWatts
          minimumFrequency
          maximumFrequency
          kind
          price
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("fullRange1"),
      patch: {
        numberOfDrivers: 4,
        supportedWatts: 300,
        recommendedWatts: 150,
        minimumFrequency: 20,
        maximumFrequency: 22000,
        price: 499.99
      }
    }),
    assert: (res) => {
      expectNoErrors(res);

      const speaker = expectPath(res, "updateSpeaker");

      if (speaker.numberOfDrivers !== 4) {
        throw new Error("Number of drivers was not updated");
      }

      if (speaker.supportedWatts !== 300) {
        throw new Error("Supported watts was not updated");
      }

      if (speaker.recommendedWatts !== 150) {
        throw new Error("Recommended watts was not updated");
      }

      if (speaker.minimumFrequency !== 20) {
        throw new Error("Minimum frequency was not updated");
      }

      if (speaker.maximumFrequency !== 22000) {
        throw new Error("Maximum frequency was not updated");
      }

      if (speaker.price !== 499.99) {
        throw new Error("Speaker price was not updated");
      }
    },
    score: 0.8333333333
  },

  // =====================================================
  // 3. CREATE LISTENING SETUPS (2.5 POINTS)
  // =====================================================

  {
    name: "Create Stereo Listening Setup",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "stereo",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2")
        ]
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setup = expectPath(res, "createListeningSetUp");

      if (setup.configuration !== "stereo" || setup.speakers.length !== 2) {
        throw new Error("Invalid stereo setup returned");
      }

      ctx.set("stereoId", setup._id);
    },
    score: 0.4166666667
  },

  {
    name: "Create Mono Listening Setup",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "mono",
        speakers: [ctx.get("fullRange3")]
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setup = expectPath(res, "createListeningSetUp");

      if (setup.configuration !== "mono" || setup.speakers.length !== 1) {
        throw new Error("Invalid mono setup returned");
      }

      ctx.set("monoId", setup._id);
    },
    score: 0.4166666667
  },

  {
    name: "Create Quadraphonic Listening Setup",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "quadraphonic",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2"),
          ctx.get("fullRange3"),
          ctx.get("fullRange4")
        ]
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setup = expectPath(res, "createListeningSetUp");

      if (setup.configuration !== "quadraphonic" || setup.speakers.length !== 4) {
        throw new Error("Invalid quadraphonic setup returned");
      }

      ctx.set("quadraphonicId", setup._id);
    },
    score: 0.4166666667
  },

  {
    name: "Create Dolby Surround Listening Setup",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "dolby_surround",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2"),
          ctx.get("fullRange3"),
          ctx.get("surround1")
        ]
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setup = expectPath(res, "createListeningSetUp");

      if (setup.configuration !== "dolby_surround" || setup.speakers.length !== 4) {
        throw new Error("Invalid Dolby Surround setup returned");
      }

      const fullRange = setup.speakers.filter(
        (speaker: any) => speaker.kind === "fullRange"
      );

      const surround = setup.speakers.filter(
        (speaker: any) => speaker.kind === "surround"
      );

      if (fullRange.length !== 3 || surround.length !== 1) {
        throw new Error("Incorrect Dolby Surround speaker composition");
      }

      ctx.set("dolbyId", setup._id);
    },
    score: 0.4166666667
  },

  {
    name: "Create DTS Listening Setup",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "dts",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2"),
          ctx.get("fullRange3"),
          ctx.get("surround1"),
          ctx.get("surround2"),
          ctx.get("subwoofer1")
        ]
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setup = expectPath(res, "createListeningSetUp");

      if (setup.configuration !== "dts" || setup.speakers.length !== 6) {
        throw new Error("Invalid DTS setup returned");
      }

      const fullRange = setup.speakers.filter(
        (speaker: any) => speaker.kind === "fullRange"
      );

      const surround = setup.speakers.filter(
        (speaker: any) => speaker.kind === "surround"
      );

      const subwoofer = setup.speakers.filter(
        (speaker: any) => speaker.kind === "subwoofer"
      );

      if (
        fullRange.length !== 3 ||
        surround.length !== 2 ||
        subwoofer.length !== 1
      ) {
        throw new Error("Incorrect DTS speaker composition");
      }

      ctx.set("dtsId", setup._id);
    },
    score: 0.4166666667
  },

  {
    name: "Create ToddAO Listening Setup",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "ToddAO",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2"),
          ctx.get("fullRange3"),
          ctx.get("fullRange4"),
          ctx.get("fullRange5"),
          ctx.get("surround1")
        ]
      }
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setup = expectPath(res, "createListeningSetUp");

      if (setup.configuration !== "ToddAO" || setup.speakers.length !== 6) {
        throw new Error("Invalid ToddAO setup returned");
      }

      const fullRange = setup.speakers.filter(
        (speaker: any) => speaker.kind === "fullRange"
      );

      const surround = setup.speakers.filter(
        (speaker: any) => speaker.kind === "surround"
      );

      if (fullRange.length !== 5 || surround.length !== 1) {
        throw new Error("Incorrect ToddAO speaker composition");
      }

      ctx.set("toddAOId", setup._id);
    },
    score: 0.4166666667
  },

  // =====================================================
  // 4. RETRIEVE LISTENING SETUPS (0.8333 POINTS)
  // =====================================================

  {
    name: "Get All Listening Setups",
    operation: `
      query {
        getListeningSetUps {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setups = expectPath(res, "getListeningSetUps");

      if (!Array.isArray(setups)) {
        throw new Error("Listening setups should be an array");
      }

      const expectedIds = [
        ctx.get("stereoId"),
        ctx.get("monoId"),
        ctx.get("quadraphonicId"),
        ctx.get("dolbyId"),
        ctx.get("dtsId"),
        ctx.get("toddAOId")
      ];

      for (const id of expectedIds) {
        if (!setups.some((setup: any) => setup._id === id)) {
          throw new Error("Created listening setup not found");
        }
      }
    },
    score: 0.4166666667
  },

  {
    name: "Get Listening Setup By ID",
    operation: `
      query GetListeningSetUp($id: ID!) {
        getListeningSetUpById(id: $id) {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("dtsId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const setup = expectPath(res, "getListeningSetUpById");

      if (setup.configuration !== "dts" || setup.speakers.length !== 6) {
        throw new Error("Incorrect listening setup returned");
      }
    },
    score: 0.4166666667
  },

  // =====================================================
  // 5. CHANGE LISTENING SETUP SPEAKERS (1.25 POINTS)
  // =====================================================

  {
    name: "Change Stereo Listening Setup Speakers",
    operation: `
      mutation ChangeListeningSetUpSpeakers($id: ID!, $speakers: [ID!]!) {
        changeListeningSetUpSpeakers(id: $id, speakers: $speakers) {
          _id
          configuration
          speakers {
            _id
            kind
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("stereoId"),
      speakers: [
        ctx.get("fullRange3"),
        ctx.get("fullRange4")
      ]
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setup = expectPath(res, "changeListeningSetUpSpeakers");

      if (setup.speakers.length !== 2) {
        throw new Error("Stereo setup speaker count was not updated");
      }

      const expectedIds = [
        ctx.get("fullRange3"),
        ctx.get("fullRange4")
      ];

      for (const id of expectedIds) {
        if (!setup.speakers.some((speaker: any) => speaker._id === id)) {
          throw new Error("New speaker was not assigned to stereo setup");
        }
      }
    },
    score: 0.625
  },

  {
    name: "Verify Listening Setup Speakers Were Persisted",
    operation: `
      query GetListeningSetUp($id: ID!) {
        getListeningSetUpById(id: $id) {
          _id
          configuration
          speakers {
            _id
          }
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("stereoId")
    }),
    assert: (res, ctx) => {
      expectNoErrors(res);

      const setup = expectPath(res, "getListeningSetUpById");

      const expectedIds = [
        ctx.get("fullRange3"),
        ctx.get("fullRange4")
      ];

      for (const id of expectedIds) {
        if (!setup.speakers.some((speaker: any) => speaker._id === id)) {
          throw new Error("Speaker relationship was not persisted");
        }
      }
    },
    score: 0.625
  },

  // =====================================================
  // 6. DELETE LISTENING SETUP (0.8333 POINTS)
  // =====================================================

  {
    name: "Delete Listening Setup",
    operation: `
      mutation DeleteListeningSetUp($id: ID!) {
        deleteListeningSetUp(id: $id)
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("stereoId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const deleted = expectPath(res, "deleteListeningSetUp");

      if (deleted !== true) {
        throw new Error("Listening setup was not deleted successfully");
      }
    },
    score: 0.625
  },

  {
    name: "Verify Listening Setup Was Deleted",
    operation: `
      query GetListeningSetUp($id: ID!) {
        getListeningSetUpById(id: $id) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      id: ctx.get("stereoId")
    }),
    assert: (res) => {
      expectNoErrors(res);

      const setup = expectPath(res, "getListeningSetUpById");

      if (setup !== null) {
        throw new Error("Listening setup still exists after deletion");
      }
    },
    score: 0.2083333333
  },

  // =====================================================
  // 7. LISTENING SETUP VALIDATION (1.25 POINTS)
  // =====================================================

  {
    name: "Reject Stereo Setup With Incorrect Number Of Speakers",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "stereo",
        speakers: [ctx.get("fullRange1")]
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error("Stereo setup accepted an incorrect number of speakers");
      }
    },
    score: 0.2083333333
  },

  {
    name: "Reject Mono Setup With Incorrect Speaker Kind",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "mono",
        speakers: [ctx.get("surround1")]
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error("Mono setup accepted a surround speaker");
      }
    },
    score: 0.2083333333
  },

  {
    name: "Reject Quadraphonic Setup With Incorrect Speaker Count",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "quadraphonic",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2")
        ]
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error("Quadraphonic setup accepted an incorrect speaker count");
      }
    },
    score: 0.2083333333
  },

  {
    name: "Reject Dolby Surround With Incorrect Speaker Composition",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "dolby_surround",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2"),
          ctx.get("surround1"),
          ctx.get("surround2")
        ]
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error("Dolby Surround accepted an incorrect speaker composition");
      }
    },
    score: 0.2083333333
  },

  {
    name: "Reject DTS With Incorrect Speaker Composition",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "dts",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2"),
          ctx.get("fullRange3"),
          ctx.get("surround1"),
          ctx.get("surround2"),
          ctx.get("fullRange4")
        ]
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error("DTS accepted an incorrect speaker composition");
      }
    },
    score: 0.2083333333
  },

  {
    name: "Reject ToddAO With Incorrect Speaker Composition",
    operation: `
      mutation CreateListeningSetUp($input: ListeningSetUpInput!) {
        createListeningSetUp(input: $input) {
          _id
        }
      }
    `,
    variables: (ctx) => ({
      input: {
        configuration: "ToddAO",
        speakers: [
          ctx.get("fullRange1"),
          ctx.get("fullRange2"),
          ctx.get("fullRange3"),
          ctx.get("fullRange4"),
          ctx.get("surround1"),
          ctx.get("surround2")
        ]
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error("ToddAO accepted an incorrect speaker composition");
      }
    },
    score: 0.2083333333
  },

  // =====================================================
  // 8. GRAPHQL INPUT VALIDATION (0.4167 POINTS)
  // =====================================================

  {
    name: "Reject Speaker Creation With Missing Required Field",
    operation: `
      mutation CreateSpeaker($input: SpeakerInput!) {
        createSpeaker(input: $input) {
          _id
        }
      }
    `,
    variables: () => ({
      input: {
        numberOfDrivers: 2,
        supportedWatts: 200,
        recommendedWatts: 100,
        minimumFrequency: 30,
        maximumFrequency: 20000,
        kind: "fullRange"
        // Missing required price
      }
    }),
    assert: (res) => {
      if (!res.errors || res.errors.length === 0) {
        throw new Error("GraphQL accepted a speaker without a required price");
      }
    },
    score: 0.4166666667
  }

];

// =====================================================
// RUN SCENARIO WITH SCORING
// =====================================================

runScenario({ url: API_URL, steps, ctx });
