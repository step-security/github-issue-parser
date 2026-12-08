import { readFileSync } from "node:fs";
import { resolve as resolvePath } from "node:path";
import { pathToFileURL } from "node:url";
import { jest, it, expect, afterEach } from "@jest/globals";

// keep tests hermetic: never call the real StepSecurity subscription API
const axiosPost = jest.fn();
const axiosMock = { post: axiosPost, isAxiosError: (e) => Boolean(e && e.isAxiosError) };
jest.unstable_mockModule("axios", () => ({ default: axiosMock }));

const { run } = await import("./index.js");
// "#" in a specifier is parsed as a URL fragment, so import this fixture via a file URL
const { default: paragraphConfusingHashesIssue } = await import(
  pathToFileURL(resolvePath("fixtures/paragraph-confusing-####/issue.js")).href
);

import readmeExampleIssue from "./fixtures/readme-example/issue.js";
import fullExampleIssue from "./fixtures/full-example/issue.js";
import mismatchedParsingIssue from "./fixtures/mismatched-parsing/issue.js";
import multipleParagraphsIssue from "./fixtures/multiple-paragraphs/issue.js";
import paragraphIgnoreCodeblockIssue from "./fixtures/paragraph-ignore-```/issue.js";
import paragraphIgnoreCodeblockShIssue from "./fixtures/paragraph-ignore-```sh/issue.js";

afterEach(() => {
  axiosPost.mockReset();
  axiosPost.mockResolvedValue({ status: 200 });
  delete process.env.GITHUB_EVENT_PATH;
});

function loadJson(path) {
  return JSON.parse(readFileSync(path, "utf-8"));
}

it("smoke test", () => {
  expect(run).toBeDefined();
  expect(typeof run).toBe("function");
});

it("readme example", async () => {
  const expectedOutput = loadJson("./fixtures/readme-example/expected.json");
  const expectedOutputJson = JSON.stringify(expectedOutput, null, 2);

  // mock ENV
  const env = {
    HOME: "<home path>",
  };

  // mock event payload
  const eventPayload = readmeExampleIssue;

  // mock fs
  const fs = {
    readFileSync(path, encoding) {
      expect(path).toBe("<template-path>");
      expect(encoding).toBe("utf8");
      return readFileSync("fixtures/readme-example/form.yml", "utf-8");
    },
    writeFileSync(path, content) {
      expect(path).toBe("<home path>/issue-parser-result.json");
      expect(content).toBe(expectedOutputJson);
    },
  };

  // mock core
  const core = {
    getInput: jest.fn(() => '<template-path>'),
    setOutput: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  };

  await run(env, eventPayload, fs, core);
  expect(core.getInput).toHaveBeenCalledWith('template-path')
  expect(core.setOutput).toHaveBeenCalledWith('jsonString', JSON.stringify(expectedOutput, null, 2))
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_favorite_dish', 'Pizza')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_favorite_color', 'Red,Blue')
  expect(core.setOutput.mock.calls.length).toBe(3)
});

it("full example", async () => {
  const expectedOutput = loadJson("./fixtures/full-example/expected.json");
  const expectedOutputJson = JSON.stringify(expectedOutput, null, 2);

  // mock ENV
  const env = {
    HOME: "<home path>",
  };

  // mock event payload
  const eventPayload = fullExampleIssue;

  // mock fs
  const fs = {
    readFileSync(path, encoding) {
      expect(path).toBe("<template-path>");
      expect(encoding).toBe("utf8");
      return readFileSync("fixtures/full-example/form.yml", "utf-8");
    },
    writeFileSync(path, content) {
      expect(path).toBe("<home path>/issue-parser-result.json");
      expect(content).toBe(expectedOutputJson);
    },
  };

  // mock core
  const core = {
    getInput: jest.fn(() => '<template-path>'),
    setOutput: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  };

  await run(env, eventPayload, fs, core);
  expect(core.getInput).toHaveBeenCalledWith('template-path')
  expect(core.setOutput).toHaveBeenCalledWith('jsonString', JSON.stringify(expectedOutput, null, 2))
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_contact', 'me@me.com')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_what_happened', 'A bug happened!')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_version', '1.0.0')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_browsers', 'Chrome, Safari')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_anything_else', 'Never give up')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_second_anything_else', 'Hot Dog is a Sandwich,Another item')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_checkbox_without_an_id', '')
  expect(core.setOutput.mock.calls.length).toBe(8)
});

it("mismatched parsing", async () => {
  const expectedOutput = loadJson("./fixtures/mismatched-parsing/expected.json");
  const expectedOutputJson = JSON.stringify(expectedOutput, null, 2);

  // mock ENV
  const env = {
    HOME: "<home path>",
  };

  // mock event payload
  const eventPayload = mismatchedParsingIssue;

  // mock fs
  const fs = {
    readFileSync(path, encoding) {
      expect(path).toBe("<template-path>");
      expect(encoding).toBe("utf8");
      return readFileSync("fixtures/mismatched-parsing/form.yml", "utf-8");
    },
    writeFileSync(path, content) {
      expect(path).toBe("<home path>/issue-parser-result.json");
      expect(content).toBe(expectedOutputJson);
    },
  };

  // mock core
  const core = {
    getInput: jest.fn(() => '<template-path>'),
    setOutput: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  };

  await run(env, eventPayload, fs, core);
  expect(core.getInput).toHaveBeenCalledWith('template-path')
  expect(core.setOutput).toHaveBeenCalledWith('jsonString', JSON.stringify(expectedOutput, null, 2))
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_your_contact_details', 'me@me.com')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_what_happened', 'A bug happened!')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_version', '1.0.0')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_what_browsers_are_you_seeing_the_problem_on', 'Chrome, Safari')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_what_else', 'Never give up')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_and_with_that', 'Hot Dog is a Sandwich,Another item')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_checkbox_without_an_id', '')
  expect(core.setOutput.mock.calls.length).toBe(8)
});

it("multiple paragraphs", async () => {
  const expectedOutput = loadJson("./fixtures/multiple-paragraphs/expected.json");
  const expectedOutputJson = JSON.stringify(expectedOutput, null, 2);

  // mock ENV
  const env = {
    HOME: "<home path>",
  };

  // mock event payload
  const eventPayload = multipleParagraphsIssue;

  // mock fs
  const fs = {
    readFileSync(path, encoding) {
      expect(path).toBe("<template-path>");
      expect(encoding).toBe("utf8");
      return readFileSync("fixtures/multiple-paragraphs/form.yml", "utf-8");
    },
    writeFileSync(path, content) {
      expect(path).toBe("<home path>/issue-parser-result.json");
      expect(content).toBe(expectedOutputJson);
    },
  };

  // mock core
  const core = {
    getInput: jest.fn(() => '<template-path>'),
    setOutput: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  };

  await run(env, eventPayload, fs, core);

  expect(core.getInput).toHaveBeenCalledWith('template-path')
  expect(core.setOutput).toHaveBeenCalledWith('jsonString', JSON.stringify(expectedOutput, null, 2))
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_textarea-one', '1st paragraph\n\n2nd paragraph')
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_textarea-two', '1st paragraph\n2nd paragraph')
  expect(core.setOutput.mock.calls.length).toBe(3)
});

it("paragraph with confusing ####", async () => {
  const expectedOutput = loadJson("./fixtures/paragraph-confusing-####/expected.json");
  const expectedOutputJson = JSON.stringify(expectedOutput, null, 2);

  // mock ENV
  const env = {
    HOME: "<home path>",
  };

  // mock event payload
  const eventPayload = paragraphConfusingHashesIssue;

  // mock fs
  const fs = {
    readFileSync(path, encoding) {
      expect(path).toBe("<template-path>");
      expect(encoding).toBe("utf8");
      return readFileSync("fixtures/paragraph-confusing-####/form.yml", "utf-8");
    },
    writeFileSync(path, content) {
      expect(path).toBe("<home path>/issue-parser-result.json");
      expect(content).toBe(expectedOutputJson);
    },
  };

  // mock core
  const core = {
    getInput: jest.fn(() => '<template-path>'),
    setOutput: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  };

  await run(env, eventPayload, fs, core);

  expect(core.getInput).toHaveBeenCalledWith('template-path')
  expect(core.setOutput).toHaveBeenCalledWith('jsonString', JSON.stringify(expectedOutput, null, 2))
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_textarea-one', 'Textarea input text 1 ####')
  expect(core.setOutput.mock.calls.length).toBe(2)
});

it("paragraph with ``` section", async () => {
  const expectedOutput = loadJson("./fixtures/paragraph-ignore-```/expected.json");
  const expectedOutputJson = JSON.stringify(expectedOutput, null, 2);

  // mock ENV
  const env = {
    HOME: "<home path>",
  };

  // mock event payload
  const eventPayload = paragraphIgnoreCodeblockIssue;

  // mock fs
  const fs = {
    readFileSync(path, encoding) {
      expect(path).toBe("<template-path>");
      expect(encoding).toBe("utf8");
      return readFileSync("fixtures/paragraph-ignore-```/form.yml", "utf-8");
    },
    writeFileSync(path, content) {
      expect(path).toBe("<home path>/issue-parser-result.json");
      expect(content).toBe(expectedOutputJson);
    },
  };

  // mock core
  const core = {
    getInput: jest.fn(() => '<template-path>'),
    setOutput: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  };

  await run(env, eventPayload, fs, core);

  expect(core.getInput).toHaveBeenCalledWith('template-path')
  expect(core.setOutput).toHaveBeenCalledWith('jsonString', JSON.stringify(expectedOutput, null, 2))
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_textarea-one', 'Textarea input text 1\n\n```\n### To be ignored tag\n```')
  expect(core.setOutput.mock.calls.length).toBe(2)
});

it("paragraph with ```sh section", async () => {
  const expectedOutput = loadJson("./fixtures/paragraph-ignore-```sh/expected.json");
  const expectedOutputJson = JSON.stringify(expectedOutput, null, 2);

  // mock ENV
  const env = {
    HOME: "<home path>",
  };

  // mock event payload
  const eventPayload = paragraphIgnoreCodeblockShIssue;

  // mock fs
  const fs = {
    readFileSync(path, encoding) {
      expect(path).toBe("<template-path>");
      expect(encoding).toBe("utf8");
      return readFileSync("fixtures/paragraph-ignore-```sh/form.yml", "utf-8");
    },
    writeFileSync(path, content) {
      expect(path).toBe("<home path>/issue-parser-result.json");
      expect(content).toBe(expectedOutputJson);
    },
  };

  // mock core
  const core = {
    getInput: jest.fn(() => '<template-path>'),
    setOutput: jest.fn(),
    info: jest.fn(),
    error: jest.fn(),
  };

  await run(env, eventPayload, fs, core);

  expect(core.getInput).toHaveBeenCalledWith('template-path')
  expect(core.setOutput).toHaveBeenCalledWith('jsonString', JSON.stringify(expectedOutput, null, 2))
  expect(core.setOutput).toHaveBeenCalledWith('issueparser_textarea-one', 'Textarea input text 1\n\n```sh\n### To be ignored tag\n```')
  expect(core.setOutput.mock.calls.length).toBe(2)
});

it("blank", async () => {
  const expectedOutput = loadJson("./fixtures/blank/expected.json");
  const expectedOutputJson = JSON.stringify(expectedOutput, null, 2);

  // mock ENV
  const env = {
    HOME: "<home path>",
  };

  // mock event payload
  const eventPayload = null;

  // mock fs
  const fs = {
    readFileSync(path, encoding) {
      expect(path).toBe("<template-path>");
      expect(encoding).toBe("utf8");
      return readFileSync("fixtures/blank/form.yml", "utf-8");
    },
    writeFileSync(path, content) {
      expect(path).toBe("<home path>/issue-parser-result.json");
      expect(content).toBe(expectedOutputJson);
    },
  };

  // mock core
  const core = {
    getInput(inputName) {
      expect(inputName).toBe("template-path");
      return "<template-path>";
    },
    setOutput(outputName, outputValue) {
      if (outputName === "jsonString") {
        expect(outputValue).toBe(expectedOutputJson);
        return;
      }

      if (outputName.startsWith("issueparser_")) {
        const key = outputName.substr("issueparser_".length);
        expect(Object.keys(expectedOutput)).toContain(key);

        expect(outputValue).toBe(expectedOutput[key]);
        return;
      }
    },
    info: jest.fn(),
    error: jest.fn(),
  };

  await run(env, eventPayload, fs, core);
});

function subscriptionCore() {
  return { getInput: jest.fn(() => ""), setOutput: jest.fn(), info: jest.fn(), error: jest.fn() };
}

it("subscription check fails the action on 403", async () => {
  axiosPost.mockRejectedValue({ isAxiosError: true, response: { status: 403 } });
  const exit = jest.spyOn(process, "exit").mockImplementation(() => {});
  const core = subscriptionCore();

  await run({ HOME: "<home path>" }, "", { readFileSync() {}, writeFileSync() {} }, core);

  expect(exit).toHaveBeenCalledWith(1);
  expect(core.error).toHaveBeenCalled();
  exit.mockRestore();
});

it("subscription check continues when the API is unreachable", async () => {
  axiosPost.mockRejectedValue(new Error("timeout"));
  const exit = jest.spyOn(process, "exit").mockImplementation(() => {});

  await run({ HOME: "<home path>" }, "", { readFileSync() {}, writeFileSync() {} }, subscriptionCore());

  expect(exit).not.toHaveBeenCalled();
  exit.mockRestore();
});

it("subscription check is skipped for public repositories", async () => {
  const eventPath = "fixtures/readme-example/public-event.json";
  const fsMod = await import("node:fs");
  fsMod.writeFileSync(eventPath, JSON.stringify({ repository: { private: false } }));
  process.env.GITHUB_EVENT_PATH = eventPath;
  try {
    await run({ HOME: "<home path>" }, "", { readFileSync() {}, writeFileSync() {} }, subscriptionCore());
  } finally {
    fsMod.unlinkSync(eventPath);
  }

  expect(axiosPost).not.toHaveBeenCalled();
});
