# Lexora

**Offline English practice for Persian speakers and small study groups.**

[**Try Lexora**](https://yousofrasouli82.github.io/lexora/Lexora.html) · [Download Lexora.html](https://github.com/yousofrasouli82/lexora/raw/refs/heads/main/Lexora.html) · [راهنمای فارسی](README.fa.md) · [Run the tests](#development)

Lexora combines flashcards, a 46-day study plan and a way to compare progress without uploading answers to a server. The entire app runs in one HTML file. It uses plain JavaScript, CSS and browser storage.

## Try it in two minutes

1. Open [**Try Lexora**](https://yousofrasouli82.github.io/lexora/Lexora.html) in a modern browser.
2. Choose a learner slot. Switch between English and Persian with the language button.
3. Open **Quiz → General quiz**. Miss a question, then open **Mistake quiz** to see it return.
4. In **Words**, add a card or star a difficult one. Open **Cards** to practise recall before revealing the translation.

For offline use, download **Lexora.html** using the link above and open the saved file in a modern browser. If GitHub shows the source, choose **Download raw file**. On Android, use **Files → Downloads → Open with → Chrome**. If your file manager only offers a preview, try a desktop browser.

## Study plan

The plan starts when a learner first opens their profile. Choose a 25, 60 or 120 minute budget. **Plan** keeps unfinished days available for catch-up.

| Practice | Feedback |
| --- | --- |
| Vocabulary | 171 starter cards, custom lists, two translation directions and typed spelling |
| Grammar | 38 topics with paired questions and bilingual explanations |
| Reading | Short passages with True, False, Not Given and one-word questions |
| Writing | Timed prompts, word count and four self-assessment criteria |
| Speaking | Rotating group roles, a timer, notes and peer assessment |

Writing and speaking ratings are entered by learners. The optional **Copy for AI** button prepares text for manual use in a chat. Lexora does not submit it. Checkpoints are practice exercises and provide no official exam score.

### How review works

A missed item enters the mistake queue. Two subsequent correct attempts clear that error. Starred cards remain available until unstarred. Spelling and each translation direction have separate histories. A miss schedules a review in ten minutes. Successful recalls move through intervals of 1, 3, 7, 14, 30 and 60 days.

## Share progress safely

Assign each group member a different slot and use the same assignments on every device. The three profiles are local convenience slots, so anyone using the same browser profile can open them.

| File | Purpose | What happens on import |
| --- | --- | --- |
| **Export report** | Share the slot, timestamp, answer totals and completion counts | The latest report for a different slot replaces its older summary. Duplicates are ignored. |
| **Back up** | Keep a private copy of one learner's cards, answers, notes and history | Restore replaces the selected matching profile after confirmation. |

Use **Team → Import reports** for group updates. Use **Restore** only with your own trusted backups. JSON files are unencrypted. Keep them out of version control.

Progress lives in the browser's local storage. The online demo and the downloaded file store progress separately. For offline use, keep the same file path, browser and browser profile. Back up before moving the file, changing devices, clearing browser data or upgrading. The public edition uses a separate storage key and backup format from the original personal build.

## Development

Use Python 3.9+ to rebuild and Node.js 18+ to test. No package installation is needed.

```sh
git clone https://github.com/yousofrasouli82/lexora.git
cd lexora
python build.py
node test.cjs
```

| File | Responsibility |
| --- | --- |
| [app.js](app.js) | Views, exercises, scheduling, local state and JSON exchange |
| [shell.html](shell.html) | Responsive layout and build placeholders |
| [vocabulary.txt](vocabulary.txt) | One topic per line, formatted as `Topic\|word=translation\|phrase=translation` |
| [grammar.txt](grammar.txt) | Topic, first prompt and three choices, Persian and English explanations, second prompt and three choices. Correct answers come first in the source. |
| [build.py](build.py) | Embeds the content and JavaScript into the distributable HTML |
| [test.cjs](test.cjs) | Runs the generated script in a Node VM with simulated browser storage and DOM elements |

Edit the sources, rebuild, then commit the regenerated **Lexora.html** alongside your changes. Append new cards to preserve existing numeric card IDs. Reordering cards can associate old review history with different words.

The smoke test exercises all 46 days, error review, profile isolation, report deduplication and backup restoration. It does not emulate a mobile browser. Before shipping, open the file directly, switch languages, reload after answering a quiz and try a report round trip between two slots.

