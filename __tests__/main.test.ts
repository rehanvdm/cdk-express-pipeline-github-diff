jest.mock(
  '@actions/core',
  () => ({
    getInput: jest.fn(),
    info: jest.fn(),
    isDebug: jest.fn().mockReturnValue(false),
    setFailed: jest.fn()
  }),
  { virtual: true }
);

jest.mock(
  '@actions/github',
  () => ({
    context: {
      eventName: 'pull_request',
      payload: {
        repository: {
          owner: { login: 'test-owner' },
          name: 'test-repo'
        },
        pull_request: {
          number: 42,
          head: { sha: 'abc123' }
        }
      }
    }
  }),
  { virtual: true }
);

jest.mock(
  '../src/main/generate.js',
  () => ({
    generate: jest.fn()
  }),
  { virtual: true }
);

jest.mock(
  '../src/main/print.js',
  () => ({
    print: jest.fn()
  }),
  { virtual: true }
);

import * as core from '@actions/core';
//@ts-expect-error TS/JS import issue but works
import { run } from '../src/main/index';
import { print } from '../src/main/print.js';

describe('run', () => {
  const mockGetInput = core.getInput as jest.Mock;
  const mockSetFailed = core.setFailed as jest.Mock;
  const mockPrint = print as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetInput.mockImplementation((name: string) => {
      if (name === 'mode') return 'print';
      if (name === 'github-token') return 'test-token';
      return '';
    });
  });

  it('calls setFailed with the message when an Error is thrown', async () => {
    mockPrint.mockRejectedValue(new Error('422 body is too long'));

    await run();

    expect(mockSetFailed).toHaveBeenCalledWith('422 body is too long');
  });

  it('calls setFailed when a plain object with a message is thrown', async () => {
    mockPrint.mockRejectedValue({ status: 422, message: 'Validation Failed' });

    await run();

    expect(mockSetFailed).toHaveBeenCalledWith('Validation Failed');
  });

  it('calls setFailed when a non-Error primitive is thrown', async () => {
    mockPrint.mockRejectedValue('unexpected failure');

    await run();

    expect(mockSetFailed).toHaveBeenCalledWith('unexpected failure');
  });
});
