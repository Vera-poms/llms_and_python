import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const DOT_HINTS: CodeHint[] = [
  {
    code: "list(zip(a, b))",
    text: "`zip(a, b)` pairs the first items together and the second items together. Wrapping it in `list(...)` lets you see the pairs: `[(1, 3), (2, 4)]`.",
  },
  { code: "sum(", text: "Adds them up: 3 + 8 = 11. That is the dot product." },
  { code: "x * y for x, y in zip(a, b)", text: "Multiplies each pair: 1 times 3 is 3, and 2 times 4 is 8." },
];

export function Lab18Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Embeddings: three Python ideas behind "meaning as numbers"</Heading>
      <Text>
        Searching a document for the exact word "cook" misses the sentence "she makes bread". A
        computer needs a way to compare <b>meaning</b>, not spelling. The trick is an{" "}
        <b>embedding</b>: a list of numbers that stands for the meaning of a word or a sentence.
        Texts with similar meaning get lists that are close together. The comparison itself needs
        only three ordinary Python ideas, and none of them is LLM-specific.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Pairing up lists</b> with <Code>zip</Code>, and the dot product
        </ListItem>
        <ListItem>
          <b>Length</b> of a list of numbers, with <Code>math.sqrt</Code>
        </ListItem>
        <ListItem>
          <b>Averaging and picking the best</b> - <Code>zip(*...)</Code>, <Code>max</Code> and <Code>.index</Code>
        </ListItem>
      </UnorderedList>

      <Heading as="h3" size="sm">Idea 1: pairing up two lists - the dot product</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        <Code>zip(a, b)</Code> walks two lists side by side and hands you the items that sit in the
        same position as pairs. If you multiply each pair and add up the results, you get the{" "}
        <b>dot product</b>.
      </Text>
      <RunnableExample labId={18} code={`a = [1, 2]
b = [3, 4]
print(list(zip(a, b)))                   # [(1, 3), (2, 4)]
print(sum(x * y for x, y in zip(a, b)))  # 11`} hints={DOT_HINTS} />

      <CodeBlock code={`a = [2, 0, 1]
b = [1, 5, 4]
print(sum(x * y for x, y in zip(a, b)))  # expected output: 6`} />
      <PracticeCell labId={18} cellId="concept-1" code={`a = [2, 0, 1]
b = [1, 5, 4]
print(sum(x * y for x, y in zip(a, b)))  # expected output: 6`} expectedOutput={`6`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The pairs are (2, 1), (0, 5) and (1, 4).
        </ListItem>
        <ListItem>
          Multiplying each pair gives 2, 0 and 4. The 0 is a good reminder: a position where one
          list has nothing adds nothing.
        </ListItem>
        <ListItem>
          Adding them gives 6.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>6</Code>. Try changing <Code>b</Code> to{" "}
        <Code>[1, 5, 0]</Code>. The answer drops to 2, because the last pair now adds nothing.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: meaning as numbers</Heading>
      <Text>
        A computer cannot compare meaning, but it can compare numbers. So each word gets a <b>vector</b>: a list of numbers. Picture the vector as an arrow. Each number says how far the arrow goes in one direction, and here each direction is a kind of meaning.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          In the toy table below each word has 2 numbers: how much it means "food" and how much it means "sport". So <Code>[1.0, 0.0]</Code> is all food.
        </ListItem>
        <ListItem>
          Words with similar meaning get similar numbers, and their arrows point the same way.
        </ListItem>
        <ListItem>
          The dot product is large when two arrows point the same way, and 0 when they have nothing in common.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. A small function works out the dot product of two vectors. A loop then compares the word <Code>bread</Code> with every word in the table.
      </Text>
      <RunnableExample labId={18} code={`def dot(a, b):
    total = 0
    for x, y in zip(a, b):
        total = total + x * y
    return total


WORDS = {"bread": [1.0, 0.0], "soup": [0.9, 0.1], "run": [0.0, 1.0]}  # [food, sport]
query = WORDS["bread"]
for word in WORDS:
    print(word, "->", round(dot(query, WORDS[word]), 2))`} hints={[
        {
          code: "def dot(a, b):",
          block: "function",
          text:
            "Works out the **dot product** of two lists of numbers: multiply the pairs, then add the " +
            "results. A bigger answer means the two arrows point more the same way.",
        },
        {
          code: "for x, y in zip(a, b):",
          block: "for loop",
          text:
            "Runs once for each pair. `x` comes from `a` and `y` comes from `b`, from the same " +
            "position.",
        },
        {
          code: "for word in WORDS:",
          block: "for loop",
          text: "Goes through every word in the table and prints its score against `bread`.",
        },
        {
          code: "zip(a, b)",
          text: "Pairs up the two lists by position: first with first, second with second.",
        },
        {
          code: "total = total + x * y",
          text: "Multiplies the pair and adds the result to the running total.",
        },
        {
          code: "WORDS = {",
          text:
            "A **dict**: each word (the key) points to its vector, a list of 2 numbers. The first " +
            "number means food, the second means sport.",
        },
        {
          code: 'WORDS["bread"]',
          text: "Looks up `bread` in the dict and gives back its vector, `[1.0, 0.0]`.",
        },
        {
          code: "WORDS[word]",
          text: "The vector of the word the loop is on right now.",
        },
        {
          code: "round(",
          text:
            "`round(number, 2)` keeps only 2 digits after the dot, so long decimals print short and " +
            "tidy.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>dot</Code> loops over the pairs, multiplies each pair and adds it to <Code>total</Code>. That is the dot product from above, now inside a function.
        </ListItem>
        <ListItem>
          <Code>bread</Code> against itself gives 1.0. <Code>soup</Code> is almost all food too, so it gives 0.9.
        </ListItem>
        <ListItem>
          <Code>run</Code> is all sport, so it gives 0.0. Nothing is shared with <Code>bread</Code>. A bigger number means closer in meaning.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />. In the new table the first number means food and the second means sport:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>dot</Code> from the worked example above, exactly as it is.
        </ListItem>
        <ListItem>
          Make a dict called <Code>WORDS</Code> with three entries: <Code>"tea"</Code> with the list <Code>[0.8, 0.2]</Code>, <Code>"goal"</Code> with <Code>[0.1, 0.9]</Code> and <Code>"jog"</Code> with <Code>[0.0, 1.0]</Code>, in that order.
        </ListItem>
        <ListItem>
          Set <Code>query = WORDS["jog"]</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for word in WORDS:</Code> and print <Code>word</Code>, <Code>"-&gt;"</Code> and <Code>round(dot(query, WORDS[word]), 2)</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={18} cellId="topic-1" withHint code={`def dot(a, b):
    total = 0
    for x, y in zip(a, b):
        total = total + x * y
    return total


WORDS = {"tea": [0.8, 0.2], "goal": [0.1, 0.9], "jog": [0.0, 1.0]}
query = WORDS["jog"]
for word in WORDS:
    print(word, "->", round(dot(query, WORDS[word]), 2))`} expectedOutput={`tea -> 0.2
goal -> 0.9
jog -> 1.0`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`tea -> 0.2
goal -> 0.9
jog -> 1.0`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>jog</Code> is <Code>[0.0, 1.0]</Code>, so it is all sport.
        </ListItem>
        <ListItem>
          <Code>tea</Code> is <Code>[0.8, 0.2]</Code>. Multiplying the pairs gives 0.0 and 0.2, so the score is 0.2.
        </ListItem>
        <ListItem>
          <Code>goal</Code> is <Code>[0.1, 0.9]</Code>, mostly sport. The pairs give 0.0 and 0.9, so the score is 0.9. <Code>jog</Code> against itself is 1.0. The sport words score high and the food word scores low.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The project gives every word a vector of 5 numbers: how much it means food, tech, sport, travel and school, in that order. For example <Code>WORD_VECTORS["bread"]</Code> is <Code>[1.0, 0.0, 0.0, 0.0, 0.0]</Code>. Only some words are in the table. Words like <Code>she</Code> or <Code>does</Code> are not.
      </Text>
      <Text>
        The dot product is the first half of the lab's <Code>cosine_similarity</Code>. The second half is the length, which is next.
      </Text>

      <Heading as="h3" size="sm">Idea 2: the length of a list of numbers</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        The length of an arrow is the square root of the sum of its squares. <Code>math.sqrt</Code>{" "}
        gives the square root: <Code>math.sqrt(16)</Code> is 4.0, because 4 times 4 is 16.
      </Text>
      <RunnableExample labId={18} code={`import math
print(math.sqrt(16))                      # 4.0
v = [3, 4]
print(math.sqrt(sum(x * x for x in v)))   # 5.0`} hints={[
        {
          code: "import math",
          text: "Loads Python's `math` toolbox. After this line you can use `math.sqrt` and more.",
        },
        {
          code: "math.sqrt(16)",
          text: "The **square root** of 16: the number that, times itself, gives 16. That is `4.0`.",
        },
        {
          code: "sum(",
          text: "Adds up all the squares: 9 + 16 = 25. Then `math.sqrt(25)` gives `5.0`.",
        },
        {
          code: "x * x for x in v",
          text: "Squares each number in `v`: 3 times 3 is 9, and 4 times 4 is 16.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>import math</Code> brings in Python's maths tools. You use them as{" "}
          <Code>math.something</Code>.
        </ListItem>
        <ListItem>
          <Code>x * x for x in v</Code> squares each number: 9 and 16. <Code>sum</Code> adds them to
          25.
        </ListItem>
        <ListItem>
          <Code>math.sqrt(25)</Code> is 5.0. So the arrow <Code>[3, 4]</Code> is 5 long. It is the
          long side of a triangle with sides 3 and 4.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`import math
v = [6, 8]
print(math.sqrt(sum(x * x for x in v)))  # expected output: 10.0`} />
      <PracticeCell labId={18} cellId="concept-2" code={`import math
v = [6, 8]
print(math.sqrt(sum(x * x for x in v)))  # expected output: 10.0`} expectedOutput={`10.0`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          6 squared is 36 and 8 squared is 64. Together they make 100.
        </ListItem>
        <ListItem>
          <Code>math.sqrt(100)</Code> is 10.0. Note it is a decimal number, not 10.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>10.0</Code>. Try <Code>[5, 12]</Code>. You should get{" "}
        <Code>13.0</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: direction matters, size does not</Heading>
      <Text>
        A long text can give a long arrow, and a long arrow gives a big dot product even when it points the wrong way. Meaning is about direction, not size. Dividing the dot product by both lengths removes the size and leaves only the direction. That is <b>cosine similarity</b>.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>1.0</Code> - same direction. Very close in meaning.
        </ListItem>
        <ListItem>
          <Code>0.0</Code> - a right angle. Nothing in common.
        </ListItem>
        <ListItem>
          <Code>-1.0</Code> - opposite directions.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. The question is about food, <Code>[1.0, 0.0]</Code>. Two documents are compared with it: a short note about food and a long essay about sport. For each one the loop prints the raw dot product and the direction-only score.
      </Text>
      <RunnableExample labId={18} code={`import math


def length(v):
    return math.sqrt(sum(x * x for x in v))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


query = [1.0, 0.0]  # a question about food
docs = {"short food note": [0.9, 0.1], "long sport essay": [2.0, 6.0]}
for name in docs:
    d = docs[name]
    direction = dot(query, d) / (length(query) * length(d))
    print(name, "-> raw dot:", round(dot(query, d), 2), "direction only:", round(direction, 3))`} hints={[
        {
          code: "def length(v):",
          block: "function",
          text:
            "The length of an arrow: square each number, add them up, then take the square root. " +
            "The sport essay `[2.0, 6.0]` is about 6.32 long.",
        },
        {
          code: "def dot(a, b):",
          block: "function",
          text: "The dot product in one line: multiply each pair of numbers, then add them all up.",
        },
        {
          code: "for name in docs:",
          block: "for loop",
          text:
            "Runs once for each document. It prints the raw dot product and the direction-only score " +
            "side by side.",
        },
        {
          code: "sum(x * y for x, y in zip(a, b))",
          text: "Pairs up the two lists with `zip`, multiplies each pair, and adds the results.",
        },
        {
          code: "query = [1.0, 0.0]",
          text: "The question as a vector: all food, no sport.",
        },
        {
          code: "docs = {",
          text:
            "A dict of two documents. Each name points to its vector `[food, sport]`. The essay has " +
            "big numbers because it is long.",
        },
        {
          code: "d = docs[name]",
          text: "Looks up the vector of the document the loop is on.",
        },
        {
          code: "dot(query, d) / (length(query) * length(d))",
          text:
            "The **cosine similarity**: the dot product divided by both lengths. This removes the " +
            "size and keeps only the direction. The food note gets 0.994, the sport essay 0.316.",
        },
        {
          code: "round(direction, 3)",
          text: "Shows the score with only 3 digits after the dot.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>length</Code> is the square root of the sum of the squares, as above. The direction-only score is the dot product divided by the two lengths.
        </ListItem>
        <ListItem>
          The long sport essay has big numbers, so its raw dot is 2.0. That is more than the 0.9 of the food note. Judged by the raw dot, the wrong document wins.
        </ListItem>
        <ListItem>
          By direction the food note scores 0.994 and the sport essay only 0.316. The right document wins.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>import math</Code>, <Code>length</Code> and <Code>dot</Code> from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Set <Code>query = [0.0, 1.0]</Code>. This is a question about sport.
        </ListItem>
        <ListItem>
          Make a dict called <Code>docs</Code> with two entries: <Code>"short sport note"</Code> with the list <Code>[0.2, 0.8]</Code>, then <Code>"long food essay"</Code> with <Code>[5.0, 3.0]</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for name in docs:</Code>. In each pass, set <Code>d = docs[name]</Code> and <Code>direction = dot(query, d) / (length(query) * length(d))</Code>.
        </ListItem>
        <ListItem>
          Still inside the loop, print <Code>name</Code>, <Code>"-&gt; raw dot:"</Code>, <Code>round(dot(query, d), 2)</Code>, <Code>"direction only:"</Code> and <Code>round(direction, 3)</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={18} cellId="topic-2" withHint code={`import math


def length(v):
    return math.sqrt(sum(x * x for x in v))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


query = [0.0, 1.0]  # a question about sport
docs = {"short sport note": [0.2, 0.8], "long food essay": [5.0, 3.0]}
for name in docs:
    d = docs[name]
    direction = dot(query, d) / (length(query) * length(d))
    print(name, "-> raw dot:", round(dot(query, d), 2), "direction only:", round(direction, 3))`} expectedOutput={`short sport note -> raw dot: 0.8 direction only: 0.97
long food essay -> raw dot: 3.0 direction only: 0.514`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`short sport note -> raw dot: 0.8 direction only: 0.97
long food essay -> raw dot: 3.0 direction only: 0.514`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The short sport note is <Code>[0.2, 0.8]</Code>. Its raw dot with the question is 0.8, and its length is about 0.825, so its direction score is 0.97.
        </ListItem>
        <ListItem>
          The long food essay is <Code>[5.0, 3.0]</Code>. Its raw dot is 3.0, bigger than 0.8. Its length is about 5.83, so its direction score is only 0.514.
        </ListItem>
        <ListItem>
          Again the raw dot picks the wrong one and the direction picks the right one.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The lab's <Code>cosine_similarity</Code> does this: the dot product of the two vectors divided by their lengths. A vector of all zeros has length 0, and you cannot divide by 0. The lab gives back <Code>0.0</Code> in that case instead of crashing.
      </Text>
      <Text>
        This is why the project scores are on one scale, from -1 to 1. The best facts in the project score 1.000, 1.000 and 0.999, no matter how many words each fact has.
      </Text>

      <Heading as="h3" size="sm">Idea 3: averaging vectors, and picking the best score</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        <Code>zip(*vectors)</Code> flips a list of lists on its side: it hands you all the first
        numbers together, then all the second numbers, and so on. The <Code>*</Code> unpacks the
        list into separate pieces for <Code>zip</Code>. Averaging each of those groups gives the
        average vector. For picking the best, <Code>max</Code> finds the highest score and{" "}
        <Code>.index</Code> says where it sits in the list.
      </Text>
      <RunnableExample labId={18} code={`vectors = [[1, 0], [3, 2]]
print(list(zip(*vectors)))                              # [(1, 3), (0, 2)]
print([sum(c) / len(vectors) for c in zip(*vectors)])   # [2.0, 1.0]
scores = [0.2, 0.9, 0.4]
print(scores.index(max(scores)))                        # 1`} hints={[
        {
          code: "zip(*vectors)",
          text:
            "The `*` unpacks the list, so this is the same as `zip([1, 0], [3, 2])`. It groups all the " +
            "first numbers, then all the second numbers: `(1, 3)` and `(0, 2)`.",
        },
        {
          code: "sum(c) / len(vectors)",
          text:
            "The average of one group: add its numbers, then divide by how many vectors there are. " +
            "`(1 + 3) / 2` is `2.0`.",
        },
        {
          code: "for c in",
          text:
            "A **list comprehension**: a short way to build a new list. The part before `for` runs " +
            "once for each group `c`, and each answer goes into the list.",
        },
        {
          code: "max(scores)",
          text: "The biggest number in the list: `0.9`.",
        },
        {
          code: "scores.index(",
          text:
            "`.index(value)` says where the value sits in the list. `0.9` is at position 1, because " +
            "counting starts at 0.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>zip(*vectors)</Code> gives <Code>(1, 3)</Code> (the first numbers) and{" "}
          <Code>(0, 2)</Code> (the second numbers).
        </ListItem>
        <ListItem>
          For each group <Code>c</Code>, <Code>sum(c) / len(vectors)</Code> is its average: 4 / 2 =
          2.0 and 2 / 2 = 1.0.
        </ListItem>
        <ListItem>
          <Code>max(scores)</Code> is 0.9. <Code>scores.index(0.9)</Code> is 1, because counting
          starts at 0 and 0.9 is the second item.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`vectors = [[2, 4], [4, 0], [0, 2]]
print([sum(c) / len(vectors) for c in zip(*vectors)])  # expected output: [2.0, 2.0]
scores = [0.1, 0.7, 0.3]
print(scores.index(max(scores)))                       # expected output: 1`} />
      <PracticeCell labId={18} cellId="concept-3" code={`vectors = [[2, 4], [4, 0], [0, 2]]
print([sum(c) / len(vectors) for c in zip(*vectors)])  # expected output: [2.0, 2.0]
scores = [0.1, 0.7, 0.3]
print(scores.index(max(scores)))                       # expected output: 1`} expectedOutput={`[2.0, 2.0]
1`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first numbers are 2, 4 and 0. Their sum is 6, divided by 3 vectors gives 2.0.
        </ListItem>
        <ListItem>
          The second numbers are 4, 0 and 2. Their sum is 6 too, so that average is also 2.0.
        </ListItem>
        <ListItem>
          The highest of the three scores is 0.7, and it is the second item, so{" "}
          <Code>.index</Code> gives 1.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>[2.0, 2.0]</Code> and then <Code>1</Code>. Try changing the
        score list so the first item is the biggest. The index should become 0.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: finding a match with no shared words</Heading>
      <Text>
        A search for the exact word "cook" misses "She bakes bread". Embeddings fix that. A whole sentence gets one vector, made by averaging the vectors of its words. Then the best match is the fact whose vector points the most the same way as the question's.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The question and the fact do not need a single word in common.
        </ListItem>
        <ListItem>
          Real embeddings are not hand-made. A trained model produces them, with hundreds or thousands of numbers per text, and the directions are not neat labels like "food". The comparison is the same one you write here.
        </ListItem>
        <ListItem>
          Once you have many vectors, you keep them in a <b>vector database</b>, which is the next lab.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. Three small functions: <Code>embed</Code> averages the vectors of the known words in a text, <Code>cosine</Code> scores two vectors by direction, and <Code>shared_words</Code> counts the words two texts have in common. A loop scores two facts for the question <Code>food to cook</Code>.
      </Text>
      <RunnableExample labId={18} code={`import math

WORDS = {"food": [1.0, 0.0], "cook": [0.9, 0.1], "bread": [1.0, 0.0], "soup": [0.9, 0.0], "run": [0.0, 1.0], "park": [0.1, 0.9]}


def embed(text):
    total = [0.0, 0.0]
    count = 0
    for word in text.lower().split():
        if word in WORDS:
            for i in range(2):
                total[i] = total[i] + WORDS[word][i]
            count = count + 1
    return [x / count for x in total]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))


def shared_words(a, b):
    count = 0
    for word in a.lower().split():
        if word in b.lower().split():
            count = count + 1
    return count


question = "food to cook"
for fact in ["bread and soup", "run in park"]:
    score = cosine(embed(question), embed(fact))
    print(fact, "-> shared words:", shared_words(question, fact), "meaning score:", round(score, 2))`} hints={[
        {
          code: "def embed(text):",
          block: "function",
          text:
            "Turns a text into one vector: the **average** of the vectors of its known words. Words " +
            "not in `WORDS`, like `to`, are skipped. `food to cook` becomes `[0.95, 0.05]`.",
        },
        {
          code: "for word in text.lower().split():",
          block: "for loop",
          text:
            "Looks at each word of the text, in small letters. Only words found in `WORDS` are added " +
            "to the total and counted.",
        },
        {
          code: "for i in range(2):",
          block: "for loop",
          text:
            "Runs twice: for position 0 (food) and position 1 (sport). Each time it adds this word's " +
            "number to the total at that position.",
        },
        {
          code: "def cosine(a, b):",
          block: "function",
          text:
            "Scores two vectors by direction: the dot product divided by both lengths. `1.0` means " +
            "the same direction, `0.0` means nothing in common.",
        },
        {
          code: "def shared_words(a, b):",
          block: "function",
          text:
            "Counts the words of text `a` that also appear in text `b`. This is a plain word search, " +
            "to compare with the meaning score.",
        },
        {
          code: 'for fact in ["bread and soup", "run in park"]:',
          block: "for loop",
          text:
            "Scores each fact against the question twice: by shared words and by meaning. Then it " +
            "prints both.",
        },
        {
          code: "if word in WORDS:",
          text: "Checks if the word is in the table. `in` on a dict looks at its keys, here the words.",
        },
        {
          code: "total[i] = total[i] + WORDS[word][i]",
          text:
            "`WORDS[word][i]` is number `i` of this word's vector. It is added to the same position " +
            "in `total`.",
        },
        {
          code: "[x / count for x in total]",
          text:
            "Divides each total by the number of known words. That turns the sum into an " +
            "**average**.",
        },
        {
          code: "return dot / (",
          text: "Divides by the two lengths, so only the direction counts, not the size.",
        },
        {
          code: "if word in b.lower().split():",
          text: "Is this word also one of the words of `b`? It must be spelled exactly the same.",
        },
        {
          code: "cosine(embed(question), embed(fact))",
          text: "Turns both texts into vectors, then scores them by direction.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Words that are not in the table, like <Code>to</Code> and <Code>and</Code>, are skipped. The question becomes the average of <Code>food</Code> and <Code>cook</Code>.
        </ListItem>
        <ListItem>
          Neither fact shares a single word with the question, so a word search finds nothing: 0 shared words twice.
        </ListItem>
        <ListItem>
          By meaning, <Code>bread and soup</Code> scores 1.0 because its words are food words. <Code>run in park</Code> scores 0.1. The meaning score finds the right fact.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>import math</Code>, the <Code>WORDS</Code> table, <Code>embed</Code>, <Code>cosine</Code> and <Code>shared_words</Code> from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Set <Code>question = "jog in the park"</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for fact in ["soup for lunch", "run fast"]:</Code>. In each pass, set <Code>score = cosine(embed(question), embed(fact))</Code>.
        </ListItem>
        <ListItem>
          Still inside the loop, print <Code>fact</Code>, <Code>"-&gt; shared words:"</Code>, <Code>shared_words(question, fact)</Code>, <Code>"meaning score:"</Code> and <Code>round(score, 2)</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={18} cellId="topic-3" withHint code={`import math

WORDS = {"food": [1.0, 0.0], "cook": [0.9, 0.1], "bread": [1.0, 0.0], "soup": [0.9, 0.0], "run": [0.0, 1.0], "park": [0.1, 0.9]}


def embed(text):
    total = [0.0, 0.0]
    count = 0
    for word in text.lower().split():
        if word in WORDS:
            for i in range(2):
                total[i] = total[i] + WORDS[word][i]
            count = count + 1
    return [x / count for x in total]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))


def shared_words(a, b):
    count = 0
    for word in a.lower().split():
        if word in b.lower().split():
            count = count + 1
    return count


question = "jog in the park"
for fact in ["soup for lunch", "run fast"]:
    score = cosine(embed(question), embed(fact))
    print(fact, "-> shared words:", shared_words(question, fact), "meaning score:", round(score, 2))`} expectedOutput={`soup for lunch -> shared words: 0 meaning score: 0.11
run fast -> shared words: 0 meaning score: 0.99`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`soup for lunch -> shared words: 0 meaning score: 0.11
run fast -> shared words: 0 meaning score: 0.99`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Only <Code>park</Code> is in the table, so the question's vector is the one for <Code>park</Code>: mostly sport.
        </ListItem>
        <ListItem>
          <Code>soup for lunch</Code> has only the food word <Code>soup</Code>, so it scores 0.11. <Code>run fast</Code> has the sport word <Code>run</Code>, so it scores 0.99.
        </ListItem>
        <ListItem>
          No fact shares a word with the question, so both counts are 0. Only the meaning score tells them apart.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The project averages the 5-number vectors of the known words in a sentence, in your <Code>embed</Code>. Then every one of the 6 facts about Ada is a vector, and so is the question. Scoring the question against each fact with <Code>cosine_similarity</Code> and taking the highest score with <Code>max</Code> and <Code>.index</Code> finds the fact that is closest in meaning.
      </Text>
      <Text>
        Here is how it looks for the question "What food does she cook?":
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Only <Code>food</Code> and <Code>cook</Code> are in the word table. Both point mostly in the "food" direction, so the question's vector does too.
        </ListItem>
        <ListItem>
          The fact "She bakes bread and cooks spicy soup on weekends." has food words, so its vector points the same way. The score is close to 1.0.
        </ListItem>
        <ListItem>
          The fact about running has sport words. Its vector points elsewhere, so the score is close to 0.
        </ListItem>
      </UnorderedList>
      <Text>
        The three questions of the project find three different facts, with scores of 1.000, 1.000 and 0.999.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        Google:{" "}
        <Link href="https://developers.google.com/machine-learning/crash-course/embeddings" isExternal color="blue.500">
          Machine Learning Crash Course - Embeddings
        </Link>
      </Text>
      <Text>
        Jay Alammar:{" "}
        <Link href="https://jalammar.github.io/illustrated-word2vec/" isExternal color="blue.500">
          The Illustrated Word2vec
        </Link>
      </Text>
    </FlatReadingPager>
  );
}
