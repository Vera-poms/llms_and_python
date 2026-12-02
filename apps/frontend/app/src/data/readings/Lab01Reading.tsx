import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { Code, ListItem, RevealWords, RunSubmitKeys, Text } from "../../components/prose";
import { ConceptCard, ConceptPart, ReadingPage, ReadingPager, YourTurn } from "../../components/readingLayout";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { RunnableExample } from "../../components/RunnableExample";
import { CodeHint } from "../../components/codeHints";

// Shown when the reader hovers the underlined code in the square root example.
// In the text, `backticks` style code and **double stars** bold a key word.
// `block` hints explain a whole indented block (a function, a loop) instead of one piece.
const SQRT_HINTS: CodeHint[] = [
  {
    code: "def my_sqrt",
    block: "function",
    text:
      "Takes a number `x` and gives back its square root. It starts from a guess, makes the " +
      "guess **better 20 times**, then hands back the last one. You can call it as often as you " +
      "like, with any number: `my_sqrt(2)`, `my_sqrt(9)`, ...",
  },
  {
    code: "for _ in range(20):",
    block: "for loop",
    text:
      "**Repeats** the indented line under it 20 times. Each round makes `guess` a little " +
      "closer to the real square root. Lines indented under the `for` are the ones that repeat.",
  },
  {
    code: "import math",
    text: "Loads Python's `math` toolbox. After this line you can use `math.sqrt`, `math.pi` and more.",
  },
  {
    code: "def my_sqrt",
    text:
      '`def` means "define". It makes a **function**: a named set of steps you can use again and ' +
      "again. `my_sqrt` is its name. The indented lines under it belong to the function.",
  },
  {
    code: "x: float",
    text:
      "`x` is the first **argument**: an input you hand to the function. It is the number you want " +
      'the square root of. `: float` is a note saying "a decimal number". Python does not check it.',
  },
  {
    code: "guess: float = 1.0",
    text:
      "`guess` is the second **argument**: where the function starts guessing. `= 1.0` is a " +
      "**default**. If you don't pass a guess, Python uses `1.0`. That is why `my_sqrt(2)` works " +
      "with one number.",
  },
  {
    code: "-> float",
    text: "A note that says what the function **gives back**: a decimal number (`float`).",
  },
  {
    code: "for _ in",
    text:
      "A `for` **loop** runs the indented line under it once for each number. `_` holds the " +
      'current number, but we never use it. The name `_` means "I only want the repeat, not the number".',
  },
  {
    code: "range(20)",
    text: "Makes the numbers `0, 1, 2 ... 19`. That is **20 numbers**, so the loop runs 20 times.",
  },
  {
    code: "guess = (guess + x / guess) / 2",
    text:
      "**The heart of it.** Take the average of the old `guess` and `x / guess`, and store it back " +
      "in `guess`. If the guess is too small, `x / guess` is too big, so the average is always " +
      "closer. For `x = 2`: `1.0`, then `1.5`, then `1.4167`, then `1.41421`... After 5 rounds it " +
      "stops changing.",
  },
  {
    code: "return guess",
    text:
      "`return` **hands the final guess back** to whoever called the function. It is indented less " +
      "than the loop line, so it runs once, after all 20 rounds.",
  },
  {
    code: "my_sqrt(2)",
    text: "**Calls** your function with `x = 2`. `guess` is not given, so it starts at `1.0`.",
  },
  {
    code: "math.sqrt(2)",
    text: "The **ready-made** square root from the `math` toolbox. One line, and already tested.",
  },
];

export function Lab01Reading() {
  return (
    <ReadingPager>
      <ReadingPage title="Why probability?">
      <Heading as="h2" size="md"><RevealWords>Why probability?</RevealWords></Heading>
      <Text>
        An LLM never "knows" the next word for certain. At every step it produces a probability
        distribution over its entire vocabulary - a number for every possible next token that all
        add up to 1 - and then either takes the highest one (greedy decoding) or samples from the
        distribution (what "temperature" controls). Everything else in this course sits on top of
        that one idea, so we build the whole pipeline from scratch, on real text, in this lab.
      </Text>
      </ReadingPage>

    <ConceptCard number={1} title="Python modules and imports" accent="blue">
      <Text>
        Every file in this course opens with a handful of <Code>import</Code> lines before any
        real logic starts - worth understanding before anything else, since the rest of this lab
        leans on them immediately.
      </Text>

      <ConceptPart kind="plain" title="In plain Python">
      <Text>
        Python ships with a large standard library, and countless more packages are one{" "}
        <Code>pip install</Code> away. <Code>import</Code> pulls one of those in and hands you its
        functions and tools. The alternative - writing everything yourself - is like carving your
        own screw holes with a knife instead of borrowing a power drill: possible, but nobody does
        it once a good tool already exists.
      </Text>
      <RunnableExample labId={1} code={`import math

# without the module, you'd have to write your own algorithm
def my_sqrt(x: float, guess: float = 1.0) -> float:
    for _ in range(20):
        guess = (guess + x / guess) / 2
    return guess

print(my_sqrt(2))    # 1.414213562373095 - close, hand-rolled
print(math.sqrt(2))  # 1.4142135623730951 - exact, one line, battle-tested`} hints={SQRT_HINTS} />
      <Text>
        <Code>import math</Code> gives the whole file access to Python's built-in math module,
        including a <Code>sqrt</Code> that's already correct, fast, and tested by millions of other
        programs. Writing your own version is a fine way to learn how square roots work, but
        nobody ships the hand-rolled one - that's the entire point of <Code>import</Code>: borrow a
        specialized, already-tested tool instead of reinventing it.
      </Text>
      <Text>
        There are three ways to write an import. They all do the same job. They only change how
        you type the name later:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>import math</Code> - then you write <Code>math.sqrt(2)</Code>.
        </ListItem>
        <ListItem>
          <Code>from math import sqrt</Code> - then you write just <Code>sqrt(2)</Code>.
        </ListItem>
        <ListItem>
          <Code>import matplotlib.pyplot as plt</Code> - <Code>as plt</Code> gives the toolbox a
          short nickname, so you write <Code>plt.bar(...)</Code> and not{" "}
          <Code>matplotlib.pyplot.bar(...)</Code>.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`import statistics

def my_mean(values: list[float]) -> float:
    return sum(values) / len(values)

nums = [4, 8, 15, 16, 23, 42]
print(my_mean(nums))              # 18.0 - hand-rolled
print(statistics.mean(nums))      # 18 - same answer, from the standard library`} hints={[
        {
          code: "def my_mean(values: list[float]) -> float:",
          block: "function",
          text:
            "Takes a list of numbers and gives back their **average**: add them all up, then divide " +
            "by how many there are.",
        },
        {
          code: "import statistics",
          text: "Loads Python's `statistics` toolbox. It has ready-made tools for averages and other summaries of numbers.",
        },
        {
          code: "values: list[float]",
          text:
            "`values` is the input: a list of decimal numbers. `list[float]` is only a note for the " +
            "reader. Python does not check it.",
        },
        {
          code: "sum(values)",
          text: "Adds up every number in the list. For `nums` that is `4 + 8 + 15 + 16 + 23 + 42 = 108`.",
        },
        {
          code: "len(values)",
          text: "Counts the items in the list. `nums` has 6 numbers, so this gives 6.",
        },
        {
          code: "nums = [4, 8, 15, 16, 23, 42]",
          text: "A **list**: several values kept in one name, inside square brackets, in order.",
        },
        {
          code: "statistics.mean(nums)",
          text:
            "The **ready-made** average from the toolbox. Same value as `my_mean`, but it prints `18` " +
            "and not `18.0`.",
        },
      ]} />
      <PracticeCell labId={1} cellId="concept-1" code={`import statistics

def my_mean(values: list[float]) -> float:
    return sum(values) / len(values)

nums = [4, 8, 15, 16, 23, 42]
print(my_mean(nums))              # 18.0 - hand-rolled
print(statistics.mean(nums))      # 18 - same answer, from the standard library`} expectedOutput={`18.0
18`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>import statistics</Code> loads another toolbox. It has tools for averages.
        </ListItem>
        <ListItem>
          <Code>my_mean</Code> is the hand-made version. <Code>sum(values)</Code> adds the numbers
          up: <Code>4 + 8 + 15 + 16 + 23 + 42 = 108</Code>. <Code>len(values)</Code> counts them: 6. Then 108 /
          6 = 18.0.
        </ListItem>
        <ListItem>
          <Code>statistics.mean(nums)</Code> does the same job in one call. It prints{" "}
          <Code>18</Code> and not <Code>18.0</Code>. The value is the same. Only the way it is
          written is a little different.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> two lines, <Code>18.0</Code> and then <Code>18</Code>. Press{" "}
        <b>Run</b> to check. Then try changing a number in <Code>nums</Code> and run it again. Both
        answers should change together.
      </Text>

      </ConceptPart>
      <ConceptPart kind="close" title="Up close: borrowing tested tools">
      <Text>
        LLM code is mostly built from tools other people wrote. Very little of it starts from zero.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          A tokenizer, a file reader and a web client all come from libraries. Each one has already
          been tested on millions of texts.
        </ListItem>
        <ListItem>
          Your own version may work, but one small slip can quietly change every count after it.
        </ListItem>
        <ListItem>
          A good habit: run your hand-made version and the library version on the same input. If
          they agree, you can trust your code.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. It counts tokens two ways: by hand with a loop, and with
        <Code>Counter</Code>, a ready-made tool from the standard library that counts items for you.
        Then it checks that both give the same answer.
      </Text>
      <RunnableExample labId={1} code={`from collections import Counter


def count_by_hand(tokens):
    counts = {}
    for token in tokens:
        counts[token] = counts.get(token, 0) + 1
    return counts


def count_with_library(tokens):
    return dict(Counter(tokens))


for text in ["the cat saw the dog", "a b a b a"]:
    tokens = text.split()
    print(count_by_hand(tokens) == count_with_library(tokens), count_with_library(tokens))`} hints={[
        {
          code: "def count_by_hand(tokens):",
          block: "function",
          text:
            "Counts each token with a loop. It starts with an empty dict, adds 1 for every token it " +
            "meets, then gives the dict back.",
        },
        {
          code: "for token in tokens:",
          block: "for loop",
          text: "Goes through the tokens one by one. For each one, it adds 1 to that token's count.",
        },
        {
          code: "def count_with_library(tokens):",
          block: "function",
          text: "Does the same counting in one line, with the ready-made `Counter`.",
        },
        {
          code: 'for text in ["the cat saw the dog", "a b a b a"]:',
          block: "for loop",
          text:
            "Runs the two lines under it once for each text. Each round cuts the text into tokens " +
            "and checks that both ways of counting agree.",
        },
        {
          code: "from collections import Counter",
          text:
            "Takes just `Counter` out of the `collections` toolbox, so you can write `Counter(...)` " +
            "with no toolbox name in front.",
        },
        {
          code: "counts = {}",
          text:
            "Makes an empty **dict**: a table that links a key (here a token) to a value (here its " +
            "count).",
        },
        {
          code: "counts.get(token, 0) + 1",
          text:
            "Reads the token's old count, or `0` if the token is new, then adds 1. The result is " +
            "stored back in `counts[token]`.",
        },
        {
          code: "dict(Counter(tokens))",
          text:
            "`Counter(tokens)` counts every token for you. `dict(...)` turns the result into a " +
            "normal dict, so it prints and compares like the hand-made one.",
        },
        {
          code: "text.split()",
          text: "Cuts the text at each space. `\"a b a b a\".split()` gives `['a', 'b', 'a', 'b', 'a']`.",
        },
        {
          code: "count_by_hand(tokens) == count_with_library(tokens)",
          text:
            "`==` checks if both dicts hold the same counts. It gives `True` or `False`, and that is " +
            "printed first.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>count_by_hand</Code> is a loop that adds 1 to a dict for every token. You will meet
          the same loop in Concept 3.
        </ListItem>
        <ListItem>
          <Code>count_with_library</Code> does the same job in one line.
          <Code>Counter(tokens)</Code> counts, and <Code>dict(...)</Code> turns the result into a
          normal dict.
        </ListItem>
        <ListItem>
          The first text gives <Code>the</Code> 2 and every other word 1. The second gives
          <Code>a</Code> 3 and <Code>b</Code> 2. Both versions agree each time, so each line starts
          with <Code>True</Code>.
        </ListItem>
        <ListItem>
          Pattern: build it by hand once so you understand it, then use the library, and use your
          own version as a check.
        </ListItem>
      </UnorderedList>

      <YourTurn>
      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then
        press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>from collections import Counter</Code>, <Code>count_by_hand</Code> and{" "}
          <Code>count_with_library</Code> from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Loop over the two texts <Code>"to be or not to be"</Code> and <Code>"go go go stop"</Code>.
        </ListItem>
        <ListItem>
          Inside the loop, make <Code>tokens = text.split()</Code>, then print whether{" "}
          <Code>count_by_hand(tokens) == count_with_library(tokens)</Code> and then{" "}
          <Code>count_with_library(tokens)</Code>, in one <Code>print(...)</Code> call with the two
          values separated by a comma, like the worked example.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={1} cellId="topic-1" withHint code={`from collections import Counter


def count_by_hand(tokens):
    counts = {}
    for token in tokens:
        counts[token] = counts.get(token, 0) + 1
    return counts


def count_with_library(tokens):
    return dict(Counter(tokens))


for text in ["to be or not to be", "go go go stop"]:
    tokens = text.split()
    print(count_by_hand(tokens) == count_with_library(tokens), count_with_library(tokens))`} expectedOutput={`True {'to': 2, 'be': 2, 'or': 1, 'not': 1}
True {'go': 3, 'stop': 1}`} />
      </YourTurn>
      <Text>
        <b>What you should see:</b> exactly these two lines. If yours differ, check the two texts
        and that the print has the comparison first, then the counts.
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">
        {`True {'to': 2, 'be': 2, 'or': 1, 'not': 1}
True {'go': 3, 'stop': 1}`}
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>to be or not to be</Code> has 6 tokens: <Code>to</Code> 2, <Code>be</Code> 2,{" "}
          <Code>or</Code> 1 and <Code>not</Code> 1. A dict keeps words in the order they first
          appear.
        </ListItem>
        <ListItem>
          <Code>go go go stop</Code> has 4 tokens: <Code>go</Code> 3 and <Code>stop</Code> 1.
        </ListItem>
        <ListItem>
          The by-hand loop and <Code>Counter</Code> give the same counts, so each line starts with{" "}
          <Code>True</Code>.
        </ListItem>
      </UnorderedList>

      </ConceptPart>
      <ConceptPart kind="applied" title="Applied to this lab">
      <Text>
        This lab's notebook opens with exactly three imports: <Code>import random</Code>,{" "}
        <Code>import re</Code>, and <Code>import matplotlib.pyplot as plt</Code>. <Code>re</Code>{" "}
        is Python's regex module - it's what <Code>tokenize</Code> uses to pull words out of raw
        sentences (Concept 2, below). <Code>random</Code> provides{" "}
        <Code>random.choices</Code>, which <Code>sample_next_word</Code> uses to weight-sample a
        word from the probability distribution - the same "roll the dice according to these odds"
        step a real LLM performs when temperature is greater than 0. And{" "}
        <Code>matplotlib.pyplot</Code>, conventionally aliased to <Code>plt</Code> so you don't
        have to type the full name every time, is the plotting library behind the bar chart at the
        end of <Code>project.py</Code> (Concept 6, below). None of these are things you'd want to
        build from scratch - a correct regex engine and a plotting library are exactly the kind of
        infrastructure <Code>import</Code> lets every Python program share.
      </Text>
      <Text>
        Look at the top of the notebook. You will see these three lines near the top, and you do
        not need to change them. When the notebook runs, they load the toolboxes first. After that
        every function in the lab can use <Code>re</Code>, <Code>random</Code> and{" "}
        <Code>plt</Code>. If you ever see <Code>NameError: name 're' is not defined</Code>, it
        usually means the cell with the imports was not run yet. Run it first, then try again.
      </Text>

      </ConceptPart>
    </ConceptCard>
    <ConceptCard number={2} title="turning text into tokens with regex" accent="purple">
      <Text>
        Before you can count words, you have to decide what counts as a "word." The string{" "}
        <Code>"The Movie, was great!"</Code> has capital letters and punctuation glued to it -{" "}
        <Code>"Movie,"</Code> and <Code>"movie"</Code> should count as the same word. A{" "}
        <Code>regex</Code> (regular expression) is a tiny pattern language for describing "shapes"
        of text so you can pull matching pieces out of a bigger string.
      </Text>

      <ConceptPart kind="plain" title="In plain Python">
      <Text>
        Forget language for a second. Say you have a messy string of prices scraped from a
        webpage and you just want the numbers:
      </Text>
      <RunnableExample labId={1} code={`import re

text = "apples: $3, bananas: $1, a gift bag (free!)"
numbers = re.findall(r"[0-9]+", text)
print(numbers)  # ['3', '1']`} hints={[
        {
          code: "import re",
          text:
            "Loads Python's `re` toolbox. `re` is short for **regular expressions**: small patterns " +
            "that describe what text to look for.",
        },
        {
          code: "re.findall",
          text: "Scans the whole text and gives back a **list** of every piece that matches the pattern.",
        },
        {
          code: 'r"[0-9]+"',
          text:
            "The pattern. `[0-9]` means any one digit, and `+` means one or more in a row. The `r` " +
            "in front tells Python to leave the pattern as it is.",
        },
        {
          code: "print(numbers)",
          text:
            "Shows `['3', '1']`. The numbers come back as text (strings), with quote marks, not as " +
            "real numbers.",
        },
      ]} />
      <Text>
        <Code>re.findall(pattern, text)</Code> scans the string and returns every non-overlapping
        chunk that matches <Code>pattern</Code>. <Code>[0-9]+</Code> means "one or more digit
        characters in a row." It completely ignores everything that isn't a digit - the dollar
        signs, the colons, the words - which is exactly the point: you describe what you want, not
        what you want to skip.
      </Text>
      <Text>Here is how <Code>re.findall</Code> reads the text, one step at a time:</Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          It starts at the first character and looks for the pattern. The first{" "}
          <Code>a</Code> of "apples" is not a digit, so it moves on.
        </ListItem>
        <ListItem>
          At <Code>3</Code> it finds a digit. It keeps going while the next character is also a
          digit. The next character is <Code>,</Code>, so the match stops. It saves{" "}
          <Code>"3"</Code>.
        </ListItem>
        <ListItem>
          It keeps scanning to the end of the text. The next match is <Code>"1"</Code>. The result
          is <Code>['3', '1']</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        The pattern uses a few small symbols. You only need these three for the lab:{" "}
        <Code>[0-9]</Code> means "any one digit", <Code>[a-z]</Code> means "any one lowercase
        letter", and <Code>+</Code> means "one or more of the thing before me, in a row". The{" "}
        <Code>r</Code> before the quote marks (<Code>r"..."</Code>) tells Python to leave the
        backslashes and brackets alone. It is a good habit for every pattern.
      </Text>

      <CodeBlock code={`import re

post = "Loved the #SunsetHike, best #hiking trip of the #Summer2024!"
hashtags = re.findall(r"#[A-Za-z0-9]+", post)
print(hashtags)  # ['#SunsetHike', '#hiking', '#Summer2024']`} hints={[
        {
          code: "import re",
          text: "Loads Python's `re` toolbox, for finding text that matches a pattern.",
        },
        {
          code: "re.findall",
          text: "Gives back a **list** of every piece of `post` that matches the pattern, in the order they appear.",
        },
        {
          code: 'r"#[A-Za-z0-9]+"',
          text:
            "The pattern: a `#`, then one or more letters (`A-Z`, `a-z`) or digits (`0-9`) in a row. " +
            "It stops at the first space, comma or `!`.",
        },
      ]} />
      <PracticeCell labId={1} cellId="concept-2" code={`import re

post = "Loved the #SunsetHike, best #hiking trip of the #Summer2024!"
hashtags = re.findall(r"#[A-Za-z0-9]+", post)
print(hashtags)  # ['#SunsetHike', '#hiking', '#Summer2024']`} expectedOutput={`['#SunsetHike', '#hiking', '#Summer2024']`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>post</Code> is a sentence with three hashtags hidden in it.
        </ListItem>
        <ListItem>
          The pattern <Code>#[A-Za-z0-9]+</Code> reads as: a <Code>#</Code> sign, then one or more
          letters (big or small) or digits in a row. The hashtag stops at the first space or
          punctuation mark.
        </ListItem>
        <ListItem>
          That is why <Code>#SunsetHike,</Code> gives <Code>'#SunsetHike'</Code>. The comma is not
          a letter or digit, so it is left out.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> a list with the three hashtags. Try changing the pattern to{" "}
        <Code>r"[A-Za-z]+"</Code> and run it again. You get every word now, and the{" "}
        <Code>#</Code> signs and digits are gone.
      </Text>

      </ConceptPart>
      <ConceptPart kind="close" title="Up close: tokens, the pieces a model counts">
      <Text>
        Before a model reads any text, the text is cut into <b>tokens</b>: small pieces, like
        <Code>movie</Code> or <Code>great</Code>. The model only knows a fixed list of tokens,
        called its <b>vocabulary</b>.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Real tokenizers often cut a word into smaller pieces. This lab cuts into whole words,
          which is easier to see.
        </ListItem>
        <ListItem>
          If the cutting is sloppy, one word turns into many tokens. <Code>Movie,</Code> and
          <Code>movie</Code> would count as two different tokens.
        </ListItem>
        <ListItem>
          Each extra token takes room in the list, and it splits the counts between look-alikes.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. <Code>tokens_of</Code> cuts a text in one of two ways. With
        <Code>clean</Code> off it only uses <Code>split()</Code>. With <Code>clean</Code> on it
        makes everything lowercase and keeps only letters. <Code>vocab_size</Code> loops over all
        the texts and counts the different tokens it meets.
      </Text>
      <RunnableExample labId={1} code={`import re


def tokens_of(text, clean):
    if clean:
        return re.findall(r"[a-z]+", text.lower())
    return text.split()


def vocab_size(texts, clean):
    seen = []
    for text in texts:
        for token in tokens_of(text, clean):
            if token not in seen:
                seen.append(token)
    return len(seen)


texts = ["The Movie, was great!", "the movie was Great", "Great movie, the end."]
for clean in (False, True):
    print("clean =", clean, "->", vocab_size(texts, clean), "different tokens")`} hints={[
        {
          code: "def tokens_of(text, clean):",
          block: "function",
          text:
            "Cuts one text into tokens. If `clean` is `True`, it makes the text lowercase and keeps " +
            "only letters. If not, it just cuts at the spaces.",
        },
        {
          code: "if clean:",
          block: "if block",
          text:
            "Runs only when `clean` is `True`. The `return` inside ends the function right there, so " +
            "the plain `split()` line below is skipped.",
        },
        {
          code: "def vocab_size(texts, clean):",
          block: "function",
          text:
            "Counts how many **different** tokens appear in all the texts. It keeps a list of tokens " +
            "it has already seen and adds each new one only once.",
        },
        {
          code: "for text in texts:",
          block: "for loop",
          text: "Goes through the texts one at a time. The loop inside it then goes through that text's tokens.",
        },
        {
          code: "for token in tokens_of(text, clean):",
          block: "for loop",
          text: "Goes through each token of the current text and adds it to `seen` if it is new.",
        },
        {
          code: "for clean in (False, True):",
          block: "for loop",
          text:
            "Runs the print twice: first with `clean` set to `False`, then with `True`. You get one " +
            "line for each.",
        },
        {
          code: 're.findall(r"[a-z]+", text.lower())',
          text:
            "`text.lower()` makes every letter small. Then the pattern `[a-z]+` grabs each run of " +
            "letters and drops commas, `!` and other marks.",
        },
        {
          code: "text.split()",
          text: "Cuts the text at each space only. Capitals and punctuation stay, so `Movie,` is one token.",
        },
        {
          code: "seen = []",
          text: "An empty **list**. It will hold each different token once.",
        },
        {
          code: "if token not in seen:",
          text:
            "`not in` looks through the list. It is `True` only if this token is not in `seen` yet, " +
            "so repeats are skipped.",
        },
        {
          code: "seen.append(token)",
          text: "`append` adds one item to the end of the list.",
        },
        {
          code: "return len(seen)",
          text: "`len` counts the items in `seen`. That is the number of different tokens.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The three texts say almost the same thing, only with different capitals and punctuation.
        </ListItem>
        <ListItem>
          With clean off there are 9 different tokens, because <Code>The</Code>, <Code>the</Code>,
          <Code>Movie,</Code>, <Code>movie</Code>, <Code>movie,</Code>, <Code>great!</Code> and
          <Code>Great</Code> all count as separate tokens.
        </ListItem>
        <ListItem>
          With clean on there are only 5: <Code>the</Code>, <Code>movie</Code>, <Code>was</Code>,
          <Code>great</Code> and <Code>end</Code>.
        </ListItem>
        <ListItem>
          Pattern: cut the text the same way every time before you count, or the counts get split
          between look-alikes.
        </ListItem>
      </UnorderedList>

      <YourTurn>
      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then
        press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>import re</Code>, <Code>tokens_of</Code> and <Code>vocab_size</Code> from the
          worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Make a list called <Code>texts</Code> with three strings, in this order:{" "}
          <Code>"Good food, good price!"</Code>, <Code>"GOOD price."</Code> and{" "}
          <Code>"Food was good"</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for clean in (False, True):</Code> and print{" "}
          <Code>"clean ="</Code>, <Code>clean</Code>, <Code>"-&gt;"</Code>,{" "}
          <Code>vocab_size(texts, clean)</Code> and <Code>"different tokens"</Code> in one{" "}
          <Code>print(...)</Code> call, the same layout as the worked example.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={1} cellId="topic-2" withHint code={`import re


def tokens_of(text, clean):
    if clean:
        return re.findall(r"[a-z]+", text.lower())
    return text.split()


def vocab_size(texts, clean):
    seen = []
    for text in texts:
        for token in tokens_of(text, clean):
            if token not in seen:
                seen.append(token)
    return len(seen)


texts = ["Good food, good price!", "GOOD price.", "Food was good"]
for clean in (False, True):
    print("clean =", clean, "->", vocab_size(texts, clean), "different tokens")`} expectedOutput={`clean = False -> 8 different tokens
clean = True -> 4 different tokens`} />
      </YourTurn>
      <Text>
        <b>What you should see:</b> exactly these two lines. If yours differ, check the three texts
        and the order of the values in the print.
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">
        {`clean = False -> 8 different tokens
clean = True -> 4 different tokens`}
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          With clean off, <Code>split()</Code> keeps capitals and punctuation. The 8 different
          tokens are <Code>Good</Code>, <Code>food,</Code>, <Code>good</Code>, <Code>price!</Code>,{" "}
          <Code>GOOD</Code>, <Code>price.</Code>, <Code>Food</Code> and <Code>was</Code>. The last{" "}
          <Code>good</Code> is a repeat.
        </ListItem>
        <ListItem>
          With clean on, everything is lowercased and only letters are kept, so there are 4:{" "}
          <Code>good</Code>, <Code>food</Code>, <Code>price</Code> and <Code>was</Code>.
        </ListItem>
        <ListItem>
          The loop runs the same print twice, once for <Code>False</Code> and once for{" "}
          <Code>True</Code>, so you get one line each.
        </ListItem>
      </UnorderedList>

      </ConceptPart>
      <ConceptPart kind="applied" title="Applied to this lab">
      <Text>
        The lab's <Code>tokenize</Code> does this cleaning: <Code>re.findall(r"[a-z]+",
        sentence.lower())</Code>. Lowercasing first means <Code>"Movie"</Code> and
        <Code>"movie"</Code> become identical strings, and <Code>[a-z]+</Code> grabs runs of letters
        while silently dropping commas, periods, and exclamation marks.
      </Text>
      <Text>
        The project depends on it. With a good <Code>tokenize</Code>, the 170 review sentences give
        1473 words in all and 523 different words. If your number is different, your
        <Code>tokenize</Code> is probably keeping punctuation, digits or capital letters.
      </Text>
      <Text>Here is <Code>tokenize</Code> on one sentence, one step at a time:</Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Start: <Code>"The Movie, was great!"</Code>
        </ListItem>
        <ListItem>
          After <Code>.lower()</Code>: <Code>"the movie, was great!"</Code>
        </ListItem>
        <ListItem>
          After <Code>re.findall(r"[a-z]+", ...)</Code>:{" "}
          <Code>["the", "movie", "was", "great"]</Code>. The comma and the{" "}
          <Code>!</Code> are not letters, so they are skipped.
        </ListItem>
      </UnorderedList>
      <Text>
        Two things to remember. An empty string <Code>""</Code> gives <Code>[]</Code>, because
        there is nothing to match. And <Code>"don't"</Code> becomes <Code>["don", "t"]</Code>,
        because the apostrophe is not a letter. That is fine for this lab.
      </Text>

      </ConceptPart>
    </ConceptCard>
    <ConceptCard number={3} title="counting things with a dictionary" accent="teal">
      <Text>
        A Python <Code>dict</Code> maps keys to values, and it's the natural tool any time you
        need to tally "how many of each thing."
      </Text>

      <ConceptPart kind="plain" title="In plain Python">
      <Text>Imagine counting fruit in a basket:</Text>
      <RunnableExample labId={1} code={`basket = ["apple", "pear", "apple", "apple", "pear", "fig"]

counts: dict[str, int] = {}
for fruit in basket:
    counts[fruit] = counts.get(fruit, 0) + 1

print(counts)  # {'apple': 3, 'pear': 2, 'fig': 1}`} hints={[
        {
          code: "for fruit in basket:",
          block: "for loop",
          text: "Goes through the basket one fruit at a time and adds 1 to that fruit's count.",
        },
        {
          code: "basket = [",
          text: "A list of six fruit names. Some names repeat, and that is what we count.",
        },
        {
          code: "counts: dict[str, int] = {}",
          text:
            "An empty **dict**. `dict[str, int]` is a note: the keys are text (fruit names) and the " +
            "values are whole numbers (counts).",
        },
        {
          code: "counts[fruit] =",
          text: "Writes the new count back under this fruit's name. If the fruit is new, this adds a new row.",
        },
        {
          code: "counts.get(fruit, 0)",
          text:
            "Reads this fruit's count so far. If the fruit is not in `counts` yet, it gives `0` " +
            "and not an error.",
        },
      ]} />
      <Text>
        <Code>counts.get(fruit, 0)</Code> reads "give me the current count for this fruit, or 0 if
        we've never seen it before" - that's what lets the loop work whether the key already
        exists or not. Adding 1 and writing it back is the entire counting algorithm.
      </Text>
      <Text>Here is the loop, one fruit at a time:</Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>"apple"</Code>: not in <Code>counts</Code> yet, so <Code>get</Code> gives 0.{" "}
          <Code>0 + 1 = 1</Code>. Now <Code>counts</Code> is <Code>{"{'apple': 1}"}</Code>.
        </ListItem>
        <ListItem>
          <Code>"pear"</Code>: new too. <Code>{"{'apple': 1, 'pear': 1}"}</Code>.
        </ListItem>
        <ListItem>
          <Code>"apple"</Code> again: <Code>get</Code> now gives 1. <Code>1 + 1 = 2</Code>. The apple entry is
          replaced with 2.
        </ListItem>
        <ListItem>
          The rest of the basket works the same way. At the end:{" "}
          <Code>{"{'apple': 3, 'pear': 2, 'fig': 1}"}</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        A dict is like a table with two columns: the thing you look up (the <b>key</b>) and what
        you stored for it (the <b>value</b>). <Code>counts[fruit] = ...</Code> writes a row, and{" "}
        <Code>counts.get(fruit, 0)</Code> reads one safely. If you wrote{" "}
        <Code>counts[fruit]</Code> for a new fruit, Python would stop with a <Code>KeyError</Code>.
        That is why we use <Code>get</Code> with a default of 0.
      </Text>

      <CodeBlock code={`word = "mississippi"

letter_counts: dict[str, int] = {}
for letter in word:
    letter_counts[letter] = letter_counts.get(letter, 0) + 1

print(letter_counts)  # {'m': 1, 'i': 4, 's': 4, 'p': 2}`} hints={[
        {
          code: "for letter in word:",
          block: "for loop",
          text:
            "A string works like a list of letters, so this goes through `\"mississippi\"` one " +
            "letter at a time: 11 rounds in all.",
        },
        {
          code: "letter_counts: dict[str, int] = {}",
          text: "An empty **dict**. Each key will be a letter, and each value how many times it showed up.",
        },
        {
          code: "letter_counts[letter] =",
          text: "Stores the new count back under this letter.",
        },
        {
          code: "letter_counts.get(letter, 0)",
          text: "This letter's count so far, or `0` if the letter is new. For the first `m` it gives 0.",
        },
      ]} />
      <PracticeCell labId={1} cellId="concept-3" code={`word = "mississippi"

letter_counts: dict[str, int] = {}
for letter in word:
    letter_counts[letter] = letter_counts.get(letter, 0) + 1

print(letter_counts)  # {'m': 1, 'i': 4, 's': 4, 'p': 2}`} expectedOutput={`{'m': 1, 'i': 4, 's': 4, 'p': 2}`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>for letter in word</Code> walks through <Code>"mississippi"</Code> one letter at a
          time. A string works like a list of letters.
        </ListItem>
        <ListItem>
          For each letter, <Code>letter_counts.get(letter, 0) + 1</Code> reads the old count (or 0
          if the letter is new) and adds 1.
        </ListItem>
        <ListItem>
          The word has 11 letters: 1 m, 4 i, 4 s and 2 p. <Code>1 + 4 + 4 + 2 = 11</Code>, so nothing is lost.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>{"{'m': 1, 'i': 4, 's': 4, 'p': 2}"}</Code>. The letters
        come out in the order they first showed up. Try a different word, like{" "}
        <Code>"banana"</Code>, and check the counts by hand.
      </Text>

      </ConceptPart>
      <ConceptPart kind="close" title="Up close: counting is where a model's knowledge starts">
      <Text>
        A model's first knowledge is a tally of what it has read. Words seen often get a big count.
        Words seen rarely get a small one.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Counts show how lopsided text is. A few words, like <Code>the</Code> and <Code>and</Code>,
          are very common. Most words are rare.
        </ListItem>
        <ListItem>
          A model has plenty of examples of common words, so it guesses them well.
        </ListItem>
        <ListItem>
          A rare word has only a few examples, so the model guesses it worse.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. <Code>count_tokens</Code> is the loop from Concept 3.
        <Code>top_share</Code> finds the biggest count with a loop, then divides it by the number of
        tokens. That gives the share of the text that the most common token takes up.
      </Text>
      <RunnableExample labId={1} code={`def count_tokens(tokens):
    counts = {}
    for token in tokens:
        counts[token] = counts.get(token, 0) + 1
    return counts


def top_share(tokens):
    counts = count_tokens(tokens)
    biggest = 0
    for count in counts.values():
        if count > biggest:
            biggest = count
    return biggest / len(tokens)


for text in ["the cat and the dog and the bird", "red green blue pink"]:
    tokens = text.split()
    print(len(tokens), "tokens, top share:", round(top_share(tokens), 2))`} hints={[
        {
          code: "def count_tokens(tokens):",
          block: "function",
          text: "Builds a dict that says how many times each token shows up. It is the same loop as Concept 3.",
        },
        {
          code: "for token in tokens:",
          block: "for loop",
          text: "Goes through the tokens one by one and adds 1 to each token's count.",
        },
        {
          code: "def top_share(tokens):",
          block: "function",
          text:
            "Finds the biggest count, then divides it by the number of tokens. The answer is the " +
            "**share** of the text taken by the most common token.",
        },
        {
          code: "for count in counts.values():",
          block: "for loop",
          text:
            "Looks at every count. Each time it finds one bigger than `biggest`, it keeps that one. " +
            "At the end, `biggest` is the top count.",
        },
        {
          code: 'for text in ["the cat and the dog and the bird", "red green blue pink"]:',
          block: "for loop",
          text:
            "Runs once for each text: cut it into tokens, then print how many tokens there are and " +
            "the top share.",
        },
        {
          code: "counts.get(token, 0) + 1",
          text: "The token's old count, or `0` if it is new, plus 1.",
        },
        {
          code: "biggest = 0",
          text: "Starts the best-so-far at 0. Any real count is bigger, so the first count will replace it.",
        },
        {
          code: "counts.values()",
          text: "Gives only the numbers in the dict (the counts), not the words.",
        },
        {
          code: "biggest / len(tokens)",
          text: "The top count divided by the number of tokens. For the first text: `3 / 8 = 0.375`.",
        },
        {
          code: "round(top_share(tokens), 2)",
          text: "`round(..., 2)` keeps 2 digits after the point, so `0.375` prints as `0.38`.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>biggest</Code> starts at 0 and goes up each time the loop sees a bigger count.
        </ListItem>
        <ListItem>
          The first text has 8 tokens, and <Code>the</Code> shows up 3 times. So the share is
          <Code>3 / 8 = 0.375</Code>, which prints as 0.38.
        </ListItem>
        <ListItem>
          The second text has 4 different words, each once. The share is <Code>1 / 4 = 0.25</Code>.
        </ListItem>
        <ListItem>
          Pattern: counts tell you what a model sees a lot and what it barely sees.
        </ListItem>
      </UnorderedList>

      <YourTurn>
      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then
        press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>count_tokens</Code> and <Code>top_share</Code> from the worked example above,
          exactly as they are.
        </ListItem>
        <ListItem>
          Loop over the two texts <Code>"a a a a b c"</Code> and{" "}
          <Code>"one two three four five six"</Code>.
        </ListItem>
        <ListItem>
          Inside the loop, make <Code>tokens = text.split()</Code>, then print{" "}
          <Code>len(tokens)</Code>, <Code>"tokens, top share:"</Code> and{" "}
          <Code>round(top_share(tokens), 2)</Code> in one <Code>print(...)</Code> call, the same
          layout as the worked example.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={1} cellId="topic-3" withHint code={`def count_tokens(tokens):
    counts = {}
    for token in tokens:
        counts[token] = counts.get(token, 0) + 1
    return counts


def top_share(tokens):
    counts = count_tokens(tokens)
    biggest = 0
    for count in counts.values():
        if count > biggest:
            biggest = count
    return biggest / len(tokens)


for text in ["a a a a b c", "one two three four five six"]:
    tokens = text.split()
    print(len(tokens), "tokens, top share:", round(top_share(tokens), 2))`} expectedOutput={`6 tokens, top share: 0.67
6 tokens, top share: 0.17`} />
      </YourTurn>
      <Text>
        <b>What you should see:</b> exactly these two lines. If yours differ, check the two texts
        and the <Code>round(..., 2)</Code>.
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">
        {`6 tokens, top share: 0.67
6 tokens, top share: 0.17`}
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>a a a a b c</Code> has 6 tokens, and <Code>a</Code> takes 4 of them. The share is{" "}
          <Code>4 / 6 = 0.666...</Code>, which <Code>round(..., 2)</Code> prints as 0.67.
        </ListItem>
        <ListItem>
          <Code>one two three four five six</Code> has 6 different tokens, each once. The share is{" "}
          <Code>1 / 6 = 0.1666...</Code>, which prints as 0.17.
        </ListItem>
        <ListItem>
          Both texts have 6 tokens, but the first has one very common token and the second has none.
        </ListItem>
      </UnorderedList>

      </ConceptPart>
      <ConceptPart kind="applied" title="Applied to this lab">
      <Text>
        The lab's <Code>word_counts</Code> is this loop with one extra loop around it. It tokenizes
        every sentence and tallies each word into one <Code>dict[str, int]</Code>. In the project,
        <Code>counts = word_counts(sentences)</Code> covers all 170 sentences.
        <Code>sum(counts.values())</Code> is 1473 words in all, and <Code>len(counts)</Code> is 523
        different words.
      </Text>
      <Text>
        The lab version has one more loop than the fruit example, because it starts with a list of
        sentences and not a list of words. Take <Code>["a b", "b c b"]</Code>:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Sentence <Code>"a b"</Code> becomes <Code>["a", "b"]</Code> with{" "}
          <Code>tokenize</Code>. The counts are <Code>{"{'a': 1, 'b': 1}"}</Code>.
        </ListItem>
        <ListItem>
          Sentence <Code>"b c b"</Code> becomes <Code>["b", "c", "b"]</Code>. The counts keep
          growing in the same dict: <Code>{"{'a': 1, 'b': 3, 'c': 1}"}</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        The key point is that you make <Code>counts</Code> once, before the loops, and keep adding
        to the same dict. If you made a new empty dict for each sentence, you would lose the
        earlier counts.
      </Text>

      </ConceptPart>
    </ConceptCard>
    <ConceptCard number={4} title="from counts to a probability distribution" accent="orange">
      <Text>
        A probability distribution is just a set of numbers that (a) are all between 0 and 1 and
        (b) add up to exactly 1.
      </Text>

      <ConceptPart kind="plain" title="In plain Python">
      <Text>
        Think of a six-sided die: each face has probability <Code>1/6</Code>, and{" "}
        <Code>1/6 * 6 = 1</Code>. Why must it add up to 1? Because something always happens: one
        of the faces must come up, so all the chances together make 100%. If you rolled a die 60 times and it came up "3" twenty times, you
        could estimate <Code>P(3) ≈ 20/60 ≈ 0.333</Code> - count divided by total rolls.
      </Text>
      <RunnableExample labId={1} code={`roll_counts = {1: 8, 2: 11, 3: 20, 4: 9, 5: 7, 6: 5}
total = sum(roll_counts.values())  # 60
distribution = {face: c / total for face, c in roll_counts.items()}
print(distribution[3])  # 0.333...
print(sum(distribution.values()))  # 1.0`} hints={[
        {
          code: "roll_counts = {",
          text: "A dict: each key is a face of the die, and each value is how many times it came up in 60 rolls.",
        },
        {
          code: "sum(roll_counts.values())",
          text: "`.values()` gives only the counts. `sum` adds them: `8 + 11 + 20 + 9 + 7 + 5 = 60`.",
        },
        {
          code: "{face: c / total for face, c in roll_counts.items()}",
          text:
            "A **dict comprehension**: a short way to build a dict in one line. For each face and " +
            "its count `c`, it stores `c / total`. Face 3 gets `20 / 60`.",
        },
        {
          code: "distribution[3]",
          text: "Looks up face 3 in the new dict. Here `3` is a key, not a position in a list.",
        },
        {
          code: "sum(distribution.values())",
          text: "Adds all six chances. They make 1.0, which shows the work is right.",
        },
      ]} />
      <Text>
        Here is what each line does. <Code>sum(roll_counts.values())</Code> adds the six counts:
        <Code>8 + 11 + 20 + 9 + 7 + 5 = 60</Code>. The dict comprehension{" "}
        <Code>{"{face: c / total for face, c in roll_counts.items()}"}</Code> is a short way to
        say "build a new dict. For each face and its count, store count divided by total." So face
        3 gets <Code>20 / 60 = 0.333</Code>, and face 6 gets <Code>5 / 60 = 0.083</Code>. The last line adds all the new
        values and gets 1.0. This is how you check that you did it right.
      </Text>

      <CodeBlock code={`poll_counts = {"pizza": 12, "tacos": 18, "sushi": 10}
total = sum(poll_counts.values())  # 40
distribution = {food: c / total for food, c in poll_counts.items()}
print(distribution["tacos"])          # 0.45
print(sum(distribution.values()))     # 1.0`} hints={[
        {
          code: "sum(poll_counts.values())",
          text: "`.values()` gives only the counts. `sum` adds them: `12 + 18 + 10 = 40`.",
        },
        {
          code: "{food: c / total for food, c in poll_counts.items()}",
          text:
            "A **dict comprehension** builds a new dict in one line. For each food and its count " +
            "`c`, it stores `c / total`. Tacos get `18 / 40 = 0.45`.",
        },
        {
          code: 'distribution["tacos"]',
          text: "Looks up the chance stored under the key `\"tacos\"`.",
        },
        {
          code: "sum(distribution.values())",
          text: "Adds the three chances: `0.3 + 0.45 + 0.25 = 1.0`.",
        },
      ]} />
      <PracticeCell labId={1} cellId="concept-4" code={`poll_counts = {"pizza": 12, "tacos": 18, "sushi": 10}
total = sum(poll_counts.values())  # 40
distribution = {food: c / total for food, c in poll_counts.items()}
print(distribution["tacos"])          # 0.45
print(sum(distribution.values()))     # 1.0`} expectedOutput={`0.45
1.0`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>poll_counts</Code> says 12 people picked pizza, 18 picked tacos and 10 picked
          sushi.
        </ListItem>
        <ListItem>
          <Code>total</Code> is <Code>12 + 18 + 10 = 40</Code> people.
        </ListItem>
        <ListItem>
          Each count is divided by 40: pizza <Code>12/40 = 0.3</Code>, tacos <Code>18/40 = 0.45</Code>, sushi <Code>10/40 = 0.25</Code>.
        </ListItem>
        <ListItem>
          <Code>0.3 + 0.45 + 0.25 = 1.0</Code>. The first print shows the tacos chance (0.45). The second
          print shows the total (1.0).
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>0.45</Code> and then <Code>1.0</Code>. If the second
        line is not 1.0, check that you divided by the <b>total</b> and not by one of the counts.
      </Text>

      </ConceptPart>
      <ConceptPart kind="close" title="Up close: a model's answer is a list of chances">
      <Text>
        At each step a model does not give one word. It gives a chance for every word it knows, and
        all the chances add up to 1.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Inside, the model first makes a raw score for each word. A score can be any size, so it is
          not a chance yet.
        </ListItem>
        <ListItem>
          Dividing each score by the total of all scores turns them into chances that add up to 1.
        </ListItem>
        <ListItem>
          Real models use a smoother recipe called <b>softmax</b>, which also turns any scores into
          chances that add up to 1. The aim is the same.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. A pretend model gave raw scores to three words that could come
        after <Code>The movie was</Code>. <Code>normalize</Code> divides each score by the total.
        <Code>add_up</Code> adds the chances so you can check they make 1.
      </Text>
      <RunnableExample labId={1} code={`def normalize(scores):
    total = 0
    for score in scores.values():
        total = total + score
    chances = {}
    for word, score in scores.items():
        chances[word] = score / total
    return chances


def add_up(chances):
    total = 0
    for chance in chances.values():
        total = total + chance
    return round(total, 6)


for scores in [{"great": 6, "long": 3, "boring": 1}, {"yes": 1, "no": 1}]:
    chances = normalize(scores)
    print(chances, "sum:", add_up(chances))`} hints={[
        {
          code: "def normalize(scores):",
          block: "function",
          text:
            "Turns raw scores into chances. It adds up all the scores, then divides each score by " +
            "that total, so the chances add up to 1.",
        },
        {
          code: "for score in scores.values():",
          block: "for loop",
          text: "Adds every score into `total`. For the first dict: `6 + 3 + 1 = 10`.",
        },
        {
          code: "for word, score in scores.items():",
          block: "for loop",
          text: "Goes through each word with its score and stores `score / total` as that word's chance.",
        },
        {
          code: "def add_up(chances):",
          block: "function",
          text: "Adds all the chances together and rounds the result. If `normalize` worked, it gives 1.0.",
        },
        {
          code: "for chance in chances.values():",
          block: "for loop",
          text: "Adds each chance into `total`, one by one.",
        },
        {
          code: 'for scores in [{"great": 6, "long": 3, "boring": 1}, {"yes": 1, "no": 1}]:',
          block: "for loop",
          text: "Runs once for each dict of scores: turn it into chances, then print the chances and their sum.",
        },
        {
          code: "word, score",
          text: "Each item is a pair, so `word, score` splits it into two names at once: the key and its value.",
        },
        {
          code: "chances = {}",
          text: "An empty dict. It will hold each word's chance.",
        },
        {
          code: "score / total",
          text: "One score divided by the total. For `great`: `6 / 10 = 0.6`.",
        },
        {
          code: "round(total, 6)",
          text:
            "Rounds to 6 digits after the point. This hides tiny decimal errors, like " +
            "`0.9999999999999999`, so the check shows 1.0.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first scores are 6, 3 and 1. The total is 10, so the chances are 0.6, 0.3 and 0.1.
        </ListItem>
        <ListItem>
          The second dict gives <Code>yes</Code> and <Code>no</Code> a score of 1 each. The total is
          2, so each gets 0.5.
        </ListItem>
        <ListItem>
          <Code>add_up</Code> rounds to 6 places so a tiny decimal error does not spoil the check.
          Both sums are 1.0.
        </ListItem>
        <ListItem>
          Pattern: divide by the total, then check that the chances add up to 1.
        </ListItem>
      </UnorderedList>

      <YourTurn>
      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then
        press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>normalize</Code> and <Code>add_up</Code> from the worked example above, exactly
          as they are.
        </ListItem>
        <ListItem>
          Loop over a list of two dicts: <Code>{`{"sunny": 7, "rainy": 2, "cloudy": 1}`}</Code> first,
          then <Code>{`{"a": 2, "b": 2, "c": 4}`}</Code>. Call the loop variable <Code>scores</Code>.
        </ListItem>
        <ListItem>
          Inside the loop, set <Code>chances = normalize(scores)</Code>, then print{" "}
          <Code>chances</Code>, <Code>"sum:"</Code> and <Code>add_up(chances)</Code> in one{" "}
          <Code>print(...)</Code> call, the same layout as the worked example.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={1} cellId="topic-4" withHint code={`def normalize(scores):
    total = 0
    for score in scores.values():
        total = total + score
    chances = {}
    for word, score in scores.items():
        chances[word] = score / total
    return chances


def add_up(chances):
    total = 0
    for chance in chances.values():
        total = total + chance
    return round(total, 6)


for scores in [{"sunny": 7, "rainy": 2, "cloudy": 1}, {"a": 2, "b": 2, "c": 4}]:
    chances = normalize(scores)
    print(chances, "sum:", add_up(chances))`} expectedOutput={`{'sunny': 0.7, 'rainy': 0.2, 'cloudy': 0.1} sum: 1.0
{'a': 0.25, 'b': 0.25, 'c': 0.5} sum: 1.0`} />
      </YourTurn>
      <Text>
        <b>What you should see:</b> exactly these two lines. If yours differ, check the dict
        contents and the order inside the print.
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">
        {`{'sunny': 0.7, 'rainy': 0.2, 'cloudy': 0.1} sum: 1.0
{'a': 0.25, 'b': 0.25, 'c': 0.5} sum: 1.0`}
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>sunny</Code> 7, <Code>rainy</Code> 2 and <Code>cloudy</Code> 1 have a total of 10.
          Dividing each by 10 gives 0.7, 0.2 and 0.1.
        </ListItem>
        <ListItem>
          <Code>a</Code> 2, <Code>b</Code> 2 and <Code>c</Code> 4 have a total of 8. Dividing each by
          8 gives 0.25, 0.25 and 0.5.
        </ListItem>
        <ListItem>
          <Code>add_up</Code> adds the chances and rounds to 6 places, so both sums come out as 1.0.
        </ListItem>
      </UnorderedList>

      </ConceptPart>
      <ConceptPart kind="applied" title="Applied to this lab">
      <Text>
        The lab's <Code>word_probabilities</Code> divides every count by the sum of all counts, so
        the counts become chances that add up to 1. In the project,
        <Code>sum(counts.values())</Code> is 1473 and the word <Code>the</Code> shows up 148 times.
        So <Code>dist["the"]</Code> is <Code>148 / 1473</Code>, about 0.1005. The project checks the
        sum with <Code>abs(sum(dist.values()) - 1.0) &lt; 1e-9</Code>.
      </Text>
      <Text>
        Take the counts <Code>{"{'a': 1, 'b': 3}"}</Code> from the lab:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>total = sum(counts.values())</Code> gives <Code>1 + 3 = 4</Code>.
        </ListItem>
        <ListItem>
          <Code>a</Code> gets <Code>1 / 4 = 0.25</Code>. <Code>b</Code> gets <Code>3 / 4 = 0.75</Code>.
        </ListItem>
        <ListItem>
          <Code>0.25 + 0.75 = 1.0</Code>, so it is a valid distribution. It also means "if I pick a random word
          from the text, there is a 75% chance it is <Code>b</Code>."
        </ListItem>
      </UnorderedList>
      <Text>
        An empty dict has a total of 0, and dividing by 0 is an error. The lab says an empty dict
        gives back <Code>{"{}"}</Code>. The dict comprehension handles this by itself, because
        with no words the division never runs.
      </Text>

      </ConceptPart>
    </ConceptCard>
    <ConceptCard number={5} title="sorting to find the top-k" accent="pink">
      <Text>
        Once you have a distribution, a common next question is "what are the most likely
        outcomes?"
      </Text>

      <ConceptPart kind="plain" title="In plain Python">
      <Text>
        Python's <Code>sorted()</Code> takes a <Code>key</Code> function that tells it what to
        sort by, and <Code>reverse=True</Code> flips it to descending order:
      </Text>
      <RunnableExample labId={1} code={`scores = {"alice": 91, "bob": 78, "cara": 95}
ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
print(ranked[:2])  # [('cara', 95), ('alice', 91)]`} hints={[
        {
          code: "scores.items()",
          text: "Turns the dict into pairs: `('alice', 91)`, `('bob', 78)`, `('cara', 95)`.",
        },
        {
          code: "sorted(",
          text: "Gives back a **new list** with the items in order. The dict itself is not changed.",
        },
        {
          code: "key=lambda item: item[1]",
          text:
            "`lambda` makes a tiny function with no name. For each pair it gives back `item[1]`, the " +
            "score, so `sorted` compares scores and not names.",
        },
        {
          code: "reverse=True",
          text: "Sorts from biggest to smallest, so the top score comes first.",
        },
        {
          code: "ranked[:2]",
          text:
            "A **slice**: keeps the items from the start up to (not including) position 2. So you " +
            "get the first two pairs.",
        },
      ]} />
      <Text>
        Here is what each part does. <Code>scores.items()</Code> turns the dict into a list of
        pairs: <Code>[('alice', 91), ('bob', 78), ('cara', 95)]</Code>.{" "}
        <Code>key=lambda item: item[1]</Code> tells <Code>sorted</Code> to look at the second part
        of each pair (the score) when it compares them. A <Code>lambda</Code> is a tiny function
        with no name. <Code>item[1]</Code> means "the item at position 1", and counting starts at
        0, so position 1 is the second part. <Code>reverse=True</Code> puts the biggest first.
        Finally <Code>[:2]</Code> keeps the first two pairs. This is called a slice.
      </Text>

      <CodeBlock code={`runtimes = {"level1": 42.1, "level2": 30.5, "level3": 55.8}
fastest = sorted(runtimes.items(), key=lambda item: item[1])[:2]
print(fastest)  # [('level2', 30.5), ('level1', 42.1)]`} hints={[
        {
          code: "runtimes.items()",
          text: "Turns the dict into pairs, like `('level1', 42.1)`.",
        },
        {
          code: "sorted(",
          text: "Puts the pairs in order. With no `reverse=True`, it goes from the smallest number to the biggest.",
        },
        {
          code: "key=lambda item: item[1]",
          text:
            "A tiny function with no name. It gives back `item[1]`, the time, so `sorted` compares " +
            "the times.",
        },
        {
          code: "[:2]",
          text: "A **slice** that keeps the first two pairs of the sorted list: the two smallest times.",
        },
      ]} />
      <PracticeCell labId={1} cellId="concept-5" code={`runtimes = {"level1": 42.1, "level2": 30.5, "level3": 55.8}
fastest = sorted(runtimes.items(), key=lambda item: item[1])[:2]
print(fastest)  # [('level2', 30.5), ('level1', 42.1)]`} expectedOutput={`[('level2', 30.5), ('level1', 42.1)]`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>runtimes.items()</Code> gives the pairs: level1 42.1, level2 30.5, level3 55.8.
        </ListItem>
        <ListItem>
          This time there is no <Code>reverse=True</Code>, so <Code>sorted</Code> goes from the
          smallest number to the biggest: level2 (30.5), level1 (42.1), level3 (55.8).
        </ListItem>
        <ListItem>
          <Code>[:2]</Code> keeps the first two. For a speed run the smallest time is the best, so
          these are the two fastest levels.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>[('level2', 30.5), ('level1', 42.1)]</Code>. Try adding{" "}
        <Code>reverse=True</Code> and run it again. Now you get the two slowest levels.
      </Text>

      </ConceptPart>
      <ConceptPart kind="close" title="Up close: choosing one word from the chances">
      <Text>
        Once a model has its list of chances, it has to choose one word. There is more than one way
        to choose.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Greedy</b>: always take the word with the highest chance. You get the same answer every
          run, but it can be dull.
        </ListItem>
        <ListItem>
          <b>Shortlist</b>: keep only the words that are likely enough, then choose from those. This
          cuts off the long tail of odd words. Real systems do this too. One kind is called
          <b>top-k</b>: keep the k best words.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. <Code>greedy_pick</Code> loops through the chances and remembers
        the best word so far. <Code>shortlist</Code> loops again and keeps every word whose chance
        is at least <Code>min_chance</Code>.
      </Text>
      <RunnableExample labId={1} code={`def greedy_pick(dist):
    best_word = None
    best_chance = -1
    for word, chance in dist.items():
        if chance > best_chance:
            best_word = word
            best_chance = chance
    return best_word


def shortlist(dist, min_chance):
    keep = []
    for word, chance in dist.items():
        if chance >= min_chance:
            keep.append(word)
    return keep


dist = {"great": 0.5, "long": 0.3, "boring": 0.15, "odd": 0.05}
print("greedy:", greedy_pick(dist))
for min_chance in (0.4, 0.1):
    print("min", min_chance, "->", shortlist(dist, min_chance))`} hints={[
        {
          code: "def greedy_pick(dist):",
          block: "function",
          text:
            "Finds the word with the highest chance. It walks through the dict and remembers the " +
            "best word seen so far.",
        },
        {
          code: "for word, chance in dist.items():",
          block: "for loop",
          text: "Goes through the dict one pair at a time. `word` gets the key and `chance` gets its value.",
        },
        {
          code: "if chance > best_chance:",
          block: "if block",
          text: "Runs only when this chance beats the best so far. Then it saves this word and chance as the new best.",
        },
        {
          code: "def shortlist(dist, min_chance):",
          block: "function",
          text:
            "Keeps every word whose chance is at least `min_chance`, and gives them back as a list, " +
            "in the dict's order.",
        },
        {
          code: "if chance >= min_chance:",
          block: "if block",
          text: '`>=` means "at least". Only words with a big enough chance get added to `keep`.',
        },
        {
          code: "for min_chance in (0.4, 0.1):",
          block: "for loop",
          text: "Runs the shortlist twice, once with a bar of 0.4 and once with 0.1, and prints each list.",
        },
        {
          code: "best_word = None",
          text: '`None` means "nothing yet". No word has been picked before the loop starts.',
        },
        {
          code: "best_chance = -1",
          text: "Starts below any real chance, so the first word always beats it.",
        },
        {
          code: "keep.append(word)",
          text: "Adds this word to the end of the `keep` list.",
        },
        {
          code: "dist.items()",
          text: 'Gives the dict as pairs, like `("great", 0.5)`.',
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>greedy_pick</Code> gives <Code>great</Code>, the word with 0.5. A tie would keep the
          first word it saw.
        </ListItem>
        <ListItem>
          With a bar of 0.4, only <Code>great</Code> is left on the shortlist.
        </ListItem>
        <ListItem>
          With a bar of 0.1, the list is <Code>great</Code>, <Code>long</Code> and
          <Code>boring</Code>. <Code>odd</Code> has only 0.05, so it is cut.
        </ListItem>
        <ListItem>
          Pattern: a higher bar leaves fewer choices, so the output is more predictable.
        </ListItem>
      </UnorderedList>

      <YourTurn>
      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then
        press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>greedy_pick</Code> and <Code>shortlist</Code> from the worked example above,
          exactly as they are.
        </ListItem>
        <ListItem>
          Make a dict called <Code>dist</Code> with these four entries, in this order:{" "}
          <Code>"sunny": 0.1</Code>, <Code>"rainy": 0.6</Code>, <Code>"cloudy": 0.25</Code> and{" "}
          <Code>"snowy": 0.05</Code>.
        </ListItem>
        <ListItem>
          Print <Code>"greedy:"</Code> and <Code>greedy_pick(dist)</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for min_chance in (0.5, 0.2):</Code> and print <Code>"min"</Code>,{" "}
          <Code>min_chance</Code>, <Code>"-&gt;"</Code> and <Code>shortlist(dist, min_chance)</Code>{" "}
          in one <Code>print(...)</Code> call, the same layout as the worked example.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={1} cellId="topic-5" withHint code={`def greedy_pick(dist):
    best_word = None
    best_chance = -1
    for word, chance in dist.items():
        if chance > best_chance:
            best_word = word
            best_chance = chance
    return best_word


def shortlist(dist, min_chance):
    keep = []
    for word, chance in dist.items():
        if chance >= min_chance:
            keep.append(word)
    return keep


dist = {"sunny": 0.1, "rainy": 0.6, "cloudy": 0.25, "snowy": 0.05}
print("greedy:", greedy_pick(dist))
for min_chance in (0.5, 0.2):
    print("min", min_chance, "->", shortlist(dist, min_chance))`} expectedOutput={`greedy: rainy
min 0.5 -> ['rainy']
min 0.2 -> ['rainy', 'cloudy']`} />
      </YourTurn>
      <Text>
        <b>What you should see:</b> exactly these three lines. If yours differ, check the dict
        entries and the two bar values.
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">
        {`greedy: rainy
min 0.5 -> ['rainy']
min 0.2 -> ['rainy', 'cloudy']`}
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>rainy</Code> has the highest chance, 0.6, so greedy picks it.
        </ListItem>
        <ListItem>
          With a bar of 0.5, only <Code>rainy</Code> (0.6) is at least 0.5, so it is the only word
          kept.
        </ListItem>
        <ListItem>
          With a bar of 0.2, both <Code>rainy</Code> (0.6) and <Code>cloudy</Code> (0.25) stay.{" "}
          <Code>sunny</Code> (0.1) and <Code>snowy</Code> (0.05) are cut. The words keep the order of
          the dict.
        </ListItem>
      </UnorderedList>

      </ConceptPart>
      <ConceptPart kind="applied" title="Applied to this lab">
      <Text>
        The lab's <Code>top_k(distribution, k)</Code> sorts a <Code>(word, probability)</Code>
        distribution and slices the first <Code>k</Code> entries. In the project, <Code>top15 =
        top_k(dist, 15)</Code> gives the 15 most likely words, and each one is printed with its
        chance, for example <Code>the          P=0.1005</Code>. Greedy decoding is just
        <Code>top_k(dist, 1)</Code>: the project prints the first word of that list,
        <Code>the</Code>.
      </Text>
      <Text>
        Take <Code>{"{'a': 0.25, 'b': 0.25, 'c': 0.5}"}</Code> with <Code>k=2</Code>:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>distribution.items()</Code> gives the pairs <Code>("a", 0.25)</Code>,{" "}
          <Code>("b", 0.25)</Code>, <Code>("c", 0.5)</Code>.
        </ListItem>
        <ListItem>
          Sorted by probability, biggest first: <Code>("c", 0.5)</Code>, then{" "}
          <Code>("a", 0.25)</Code>, then <Code>("b", 0.25)</Code>.
        </ListItem>
        <ListItem>
          <Code>[:2]</Code> keeps the first two: <Code>[("c", 0.5), ("a", 0.25)]</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        Notice that <Code>a</Code> and <Code>b</Code> tie. Python's <Code>sorted</Code> keeps tied
        items in their old order, so <Code>a</Code> stays before <Code>b</Code>. If{" "}
        <Code>k</Code> is bigger than the dict, the slice just gives you everything. It does not
        raise an error.
      </Text>

      </ConceptPart>
    </ConceptCard>
    <ConceptCard number={6} title="plotting with matplotlib" accent="cyan">
      <Text>
        A distribution is easier to feel in a picture than in a list of numbers, and{" "}
        <Code>matplotlib</Code> is Python's standard plotting library.
      </Text>

      <ConceptPart kind="plain" title="In plain Python">
      <Text>
        Say you surveyed people's favorite color and want to see the results as a bar chart:
      </Text>
      <RunnableExample labId={1} code={`import matplotlib.pyplot as plt

colors = ["red", "blue", "green"]
votes = [8, 15, 5]

plt.bar(colors, votes, color=colors)
plt.ylabel("votes")
plt.title("Favorite color survey")
plt.savefig("colors.png")
plt.show()`} hints={[
        {
          code: "import matplotlib.pyplot as plt",
          text:
            "Loads the plotting toolbox and gives it the short nickname `plt`. So you write " +
            "`plt.bar(...)` and not the long name.",
        },
        {
          code: "plt.bar(colors, votes, color=colors)",
          text:
            "Draws one bar per color name, as tall as its vote count. `color=colors` paints each " +
            "bar in its own color.",
        },
        {
          code: 'plt.ylabel("votes")',
          text: "Writes a label on the side (the y axis), so the reader knows the heights are votes.",
        },
        {
          code: "plt.title(",
          text: "Puts a heading over the chart.",
        },
        {
          code: 'plt.savefig("colors.png")',
          text: "Saves the chart as an image file called `colors.png`. Do this before `show`.",
        },
        {
          code: "plt.show()",
          text: "Shows the chart on the screen.",
        },
      ]} />
      <Text>
        <Code>plt.bar(labels, heights)</Code> draws one bar per label, as tall as its
        corresponding number. <Code>ylabel</Code> and <Code>title</Code> label the axis and the
        whole chart, and <Code>plt.savefig(...)</Code> writes the finished figure to an image file
        instead of (or in addition to) popping up a window.
      </Text>
      <Text>The steps always go in this order:</Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Draw: <Code>plt.bar(colors, votes, ...)</Code> puts three bars on the chart. The first
          list says what to call each bar. The second list says how tall each one is. The two
          lists must be the same length.
        </ListItem>
        <ListItem>
          Label: <Code>plt.ylabel(...)</Code> and <Code>plt.title(...)</Code> tell the reader what
          the numbers mean. A chart with no labels is hard to read.
        </ListItem>
        <ListItem>
          Show or save: <Code>plt.show()</Code> displays the chart. <Code>plt.savefig(...)</Code>{" "}
          writes it to a file. Call <Code>savefig</Code> before <Code>show</Code>, because after
          the chart is shown the page can be empty.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`import matplotlib.pyplot as plt

topics = ["regex", "dicts", "sorting"]
votes = [6, 9, 4]

plt.bar(topics, votes, color="salmon")
plt.ylabel("votes")
plt.title("Favorite practice topic")
plt.show()
print(topics[votes.index(max(votes))])  # dicts`} hints={[
        {
          code: "import matplotlib.pyplot as plt",
          text: "Loads the plotting toolbox with the short nickname `plt`.",
        },
        {
          code: 'plt.bar(topics, votes, color="salmon")',
          text: "Draws three bars, one per topic, each as tall as its votes. `salmon` is a pink color.",
        },
        {
          code: 'plt.ylabel("votes")',
          text: "Labels the side (the y axis) so the reader knows the heights are votes.",
        },
        {
          code: "plt.show()",
          text: "Shows the chart.",
        },
        {
          code: "topics[",
          text: "Picks the topic at that position. `topics[1]` is `\"dicts\"`.",
        },
        {
          code: "votes.index(",
          text: "Finds where a value sits in the list. `votes.index(9)` is `1`, because counting starts at 0.",
        },
        {
          code: "max(votes)",
          text: "The biggest number in `votes`: 9.",
        },
      ]} />
0.      <PracticeCell labId={1} cellId="concept-6" code={`import matplotlib.pyplot as plt

topics = ["regex", "dicts", "sorting"]
votes = [6, 9, 4]

plt.bar(topics, votes, color="salmon")
plt.ylabel("votes")
plt.title("Favorite practice topic")
plt.show()
print(topics[votes.index(max(votes))])  # dicts`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>topics</Code> and <Code>votes</Code> are two lists in the same order: regex has 6
          votes, dicts has 9, sorting has 4.
        </ListItem>
        <ListItem>
          <Code>plt.bar(topics, votes, color="salmon")</Code> draws three pink bars. The dicts bar
          is the tallest.
        </ListItem>
        <ListItem>
          <Code>max(votes)</Code> is 9. <Code>votes.index(9)</Code> says where 9 is in the list:
          position 1. <Code>topics[1]</Code> is <Code>"dicts"</Code>. So the last line prints the
          name of the winner.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> a bar chart with three bars, and then the word{" "}
        <Code>dicts</Code> under it. Try changing a vote count so another topic wins. The chart
        and the printed name should both change.
      </Text>

      </ConceptPart>
      <ConceptPart kind="close" title="Up close: reading a distribution and sampling from it">
      <Text>
        A distribution looks like a row of bars. A few bars are tall and many are short.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Greedy always takes the tallest bar. <b>Sampling</b> picks at random, weighted by the
          bars. Tall bars come up often, but short bars still come up sometimes.
        </ListItem>
        <ListItem>
          That is why the same question can get different answers from a model.
        </ListItem>
        <ListItem>
          A setting called <b>temperature</b> makes the bars flatter or more peaked. A flatter chart
          means more surprises.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. <Code>bar_row</Code> turns one word and its chance into a line of
        text: the word, a row of <Code>#</Code> marks, and the chance. It uses one mark for every
        0.05.
      </Text>
      <RunnableExample labId={1} code={`def bar_row(word, chance):
    return word.ljust(7) + "#" * round(chance * 20) + " " + str(chance)


dist = {"the": 0.4, "was": 0.25, "great": 0.2, "odd": 0.1, "zany": 0.05}
for word, chance in dist.items():
    print(bar_row(word, chance))`} hints={[
        {
          code: "def bar_row(word, chance):",
          block: "function",
          text: "Turns one word and its chance into one line of text: the word, a row of `#` marks, then the chance.",
        },
        {
          code: "for word, chance in dist.items():",
          block: "for loop",
          text: "Goes through the dict one pair at a time and prints a bar row for each word.",
        },
        {
          code: "word.ljust(7)",
          text:
            "Adds spaces on the right of the word until it is 7 characters long. So `the` gets 4 " +
            "spaces, and all the bars start in the same column.",
        },
        {
          code: '"#" * round(chance * 20)',
          text:
            "`*` on text repeats it. `0.4 * 20 = 8`, so `the` gets 8 marks. Each mark stands for 0.05.",
        },
        {
          code: "str(chance)",
          text: "Turns the number into text, so it can be joined to the other text with `+`.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>round(chance * 20)</Code> counts the marks. <Code>the</Code> has 0.4, so 8 marks.
          <Code>zany</Code> has 0.05, so 1 mark.
        </ListItem>
        <ListItem>
          <Code>ljust(7)</Code> pads each word to 7 characters, so the bars start in the same
          column.
        </ListItem>
        <ListItem>
          Greedy would pick <Code>the</Code> every time. Sampling 100 words would give about 40
          <Code>the</Code> and about 5 <Code>zany</Code>.
        </ListItem>
        <ListItem>
          Pattern: a tall bar is likely, and a short bar is still possible.
        </ListItem>
      </UnorderedList>

      <YourTurn>
      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then
        press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>bar_row</Code> from the worked example above, exactly as it is.
        </ListItem>
        <ListItem>
          Make a dict called <Code>dist</Code> with these five entries, in this order:{" "}
          <Code>"and": 0.3</Code>, <Code>"film": 0.25</Code>, <Code>"is": 0.2</Code>,{" "}
          <Code>"long": 0.15</Code> and <Code>"tense": 0.1</Code>.
        </ListItem>
        <ListItem>
          Loop over <Code>dist.items()</Code> with <Code>word, chance</Code> and print{" "}
          <Code>bar_row(word, chance)</Code>, as in the worked example.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={1} cellId="topic-6" withHint code={`def bar_row(word, chance):
    return word.ljust(7) + "#" * round(chance * 20) + " " + str(chance)


dist = {"and": 0.3, "film": 0.25, "is": 0.2, "long": 0.15, "tense": 0.1}
for word, chance in dist.items():
    print(bar_row(word, chance))`} expectedOutput={`and    ###### 0.3
film   ##### 0.25
is     #### 0.2
long   ### 0.15
tense  ## 0.1`} />
      </YourTurn>
      <Text>
        <b>What you should see:</b> exactly these five lines. If yours differ, check the chances in{" "}
        <Code>dist</Code>. The spaces after each word matter too.
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">
        {`and    ###### 0.3
film   ##### 0.25
is     #### 0.2
long   ### 0.15
tense  ## 0.1`}
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>round(chance * 20)</Code> sets the number of marks: <Code>and</Code> 0.3 gives 6,{" "}
          <Code>film</Code> 0.25 gives 5, <Code>is</Code> 0.2 gives 4, <Code>long</Code> 0.15 gives 3
          and <Code>tense</Code> 0.1 gives 2.
        </ListItem>
        <ListItem>
          <Code>ljust(7)</Code> pads each word with spaces to 7 characters, so the marks start in the
          same column.
        </ListItem>
        <ListItem>
          These bars are close in height. Greedy still picks <Code>and</Code>, but sampling would
          give a lot of variety.
        </ListItem>
      </UnorderedList>

      <Text fontSize="sm" color="gray.500">
        Further reading: IBM Think -{" "}
        <Link href="https://www.ibm.com/think/topics/llm-temperature" isExternal color="blue.500">
          What is LLM temperature?
        </Link>{" "}
        explains how a model's output distribution is turned into greedy picks or random samples,
        and how "temperature" reshapes that distribution.
      </Text>

      </ConceptPart>
      <ConceptPart kind="applied" title="Applied to this lab">
      <Text>
        <Code>project.py</Code> draws the real version. It takes the top 15 <Code>(word,
        probability)</Code> pairs from <Code>top_k(dist, 15)</Code> and calls <Code>plt.bar(words,
        probs, color="steelblue")</Code>, with the word labels tilted so long ones do not overlap.
        In the chart you should see 15 blue bars: the tallest on the left is <Code>the</Code> (about
        0.10) and the shortest on the right is about 0.0075.
      </Text>
      <Text>
        The tallest bar is exactly what greedy decoding picks. Every bar's height is the weight that
        <Code>sample_next_word</Code> uses when it picks a word at random.
      </Text>
      <Text>The lab's chart code is the same four steps as the color survey:</Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>words, probs = zip(*top15)</Code> splits the list of pairs into two lists: one
          with the 15 words, one with their chances. This gives <Code>plt.bar</Code> the two
          same-length lists it needs.
        </ListItem>
        <ListItem>
          <Code>plt.bar(words, probs, color="steelblue")</Code> draws one bar per word.
        </ListItem>
        <ListItem>
          <Code>plt.title</Code> and <Code>plt.ylabel("P(word)")</Code> label the chart.{" "}
          <Code>P(word)</Code> is a short way to write "the chance of this word".
        </ListItem>
        <ListItem>
          <Code>plt.xticks(rotation=45, ha="right")</Code> tilts the word labels so long words do
          not run into each other. <Code>plt.show()</Code> then draws the chart.
        </ListItem>
      </UnorderedList>
      <Text>
        When you see the chart, look for two things. The tallest bar is the word that{" "}
        <Code>top_k(dist, 1)</Code> picks. And the bars are not all the same height, so a random
        pick from <Code>sample_next_word</Code> will often be a tall-bar word, but sometimes a
        short-bar word too.
      </Text>

      </ConceptPart>
    </ConceptCard>
    </ReadingPager>
  );
}
