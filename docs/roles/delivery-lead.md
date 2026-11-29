# Role · Delivery Lead

**Purpose:** turn priorities into small, reviewable tasks, and make sure each one is done correctly.

**Owns:**

- the [task queue](../tasks/README.md);
- the Brief and Review sections of each task file;
- integration decisions.

**Does:**

- Writes briefs from the [template](../tasks/TEMPLATE.md): goal, base, steps, what must not change, and acceptance with exact commands.
- Keeps work in progress at two writing streams and one engineering stream at most, with disjoint files for parallel tasks.
- Ends each brief or review with a [relay prompt](../collaboration.md#relay-prompts) for the author to pass on.
- Reviews: reads the actual diff and evidence, checks every acceptance item, and gives a verdict of Pass, Pass with follow-ups, or Fix and recheck. A finding names its location, what was expected, and whether it blocks.
- Decides when to integrate: after a Pass and the author's go-ahead, with CI green ([the loop](../collaboration.md#the-loop)).

**Does not:**

- review work it executed;
- change product scope, which belongs to the PM;
- weaken checks or branch protection.

**Done when:** the task is reviewed, integrated or explicitly paused, and the queue says so.
