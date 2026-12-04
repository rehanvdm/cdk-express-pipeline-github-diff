import * as cloudformationDiff from '@aws-cdk/cloudformation-diff';
import { Toolkit } from '@aws-cdk/toolkit-lib';
import * as cdk from 'aws-cdk-lib';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as fs from 'node:fs';
import * as os from 'node:os';
import path from 'node:path';

// generate mode reads cdk.out with fromAssemblyDirectory, so an auto-updated toolkit-lib must keep that path working.
test('toolkit-lib reads a synthesized cloud assembly directory', async () => {
  const outdir = fs.mkdtempSync(path.join(os.tmpdir(), 'schema-'));
  const app = new cdk.App({ outdir });
  new sns.Topic(new cdk.Stack(app, 'SchemaCheck'), 'Topic');
  app.synth();

  const toolkit = new Toolkit({
    ioHost: {
      notify: async () => {},
      requestResponse: async (msg) => msg.defaultResponse
    }
  });
  const stacks = await toolkit.list(await toolkit.fromAssemblyDirectory(outdir));

  expect(stacks.map((stack) => stack.name)).toEqual(['SchemaCheck']);
  fs.rmSync(outdir, { recursive: true, force: true });
});

// toolkit-lib accepts any "@aws-cdk/cloudformation-diff": "^2", but change set diffs call this function, which old 2.x versions lack.
test('cloudformation-diff has the functions toolkit-lib calls for change set diffs', () => {
  expect(typeof cloudformationDiff.propertiesHiddenByChangeSet).toBe('function');
});
