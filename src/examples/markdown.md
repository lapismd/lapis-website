<!-- example:task-states -->

- [ ] Unchecked
- [x] Complete
- [/] In progress
- [?] Needs decision
- [-] Cancelled
- [!] Important
- [>] Forwarded
- [<] Scheduled
- [l] Location
- [*] Starred
- [i] Information
- [S] Savings
- [I] Idea
- [f] Fire
- [k] Key
- [u] Trending up
- [d] Trending down
- [w] Win
- [p] Thumbs up
- [c] Thumbs down
- [b] Bookmark
- ["] Quote

<!-- example:callout-types -->

> [!note]
> Record why the team chose this approach.

> [!abstract]
> The first draft is ready for review.

> [!info]
> The shared folder contains the latest files.

> [!todo]
> Send the agenda before Thursday.

> [!tip]
> Link to the project note from your daily note.

> [!success]
> All three reviewers approved the draft.

> [!question]
> Can we move the deadline to Friday?

> [!warning]
> Export a copy before changing the template.

> [!failure]
> The import skipped two files with duplicate names.

> [!danger]
> Deleting the vault folder removes the original notes.

> [!bug]
> The list jumps to the top after reopening a note.

> [!example]
> Give each meeting note a date and a project tag.

> [!quote]
> “Start where you are. Use what you have.”

<!-- example:folding-callouts -->

> [!tip]+ Expanded by default
> Keep the action items next to your meeting notes.

> [!info]- Collapsed by default
> These details are visible after you expand the callout.

<!-- example:list-callouts -->

- & Highlighted follow-up
- ? Open question
- ! High-risk issue
- @ Reading or reference item
- $ Success or win
- % Low-priority item
- ~ Alternate emphasis

<!-- example:math -->

Inline math: $E = mc^2$.

$$
\sum_{n=1}^{5} n = 15
$$


<!-- example:mermaid -->

```mermaid
flowchart LR
  Draft --> Review --> Published
```

<!-- example:doodle-dividers -->

**Scribble**

<!-- mira-divider:v1:1234abc2 -->
---

**Waves**

<!-- mira-divider:v1:1234abde -->
---

**Loop**

<!-- mira-divider:v1:1234abcb -->
---

**Zigzag**

<!-- mira-divider:v1:1234abc1 -->
---

**Kink**

<!-- mira-divider:v1:1234abc0 -->
---

**Swoop**

<!-- mira-divider:v1:1234abc5 -->
---

**Notch**

<!-- mira-divider:v1:1234abc3 -->
---

**Plain**

<!-- mira-divider:v1:1234abcc -->
---
 
<!-- example:paragraphs -->

This is the first paragraph.

This line starts a new paragraph.<br>
This line continues the same paragraph.

<!-- example:headings -->

# Heading 1

## Heading 2

### Heading 3

#### Heading 4

##### Heading 5

###### Heading 6

<!-- example:emphasis -->

**Bold**, *italic*, ***bold and italic***, and ~~strikethrough~~.

**Bold with _nested italic_ inside.**

<!-- example:quotes -->

> Pack what you need for the field trip.
>
> - Bring a notebook.
> - Keep a spare pencil in your bag.

<!-- example:unordered -->

- Prepare the field kit
  - Pack the notebook
  - Check the batteries
- Confirm the route

<!-- example:ordered -->

1. Draft the plan.
2. Ask for feedback.
3. Publish the revised plan.

<!-- example:rule -->

End of the morning notes.

---

Afternoon fieldwork starts here.

<!-- example:footnotes -->

The boardwalk reopened in spring.[^field-notes]

[^field-notes]: Recorded during the April site visit.

<!-- example:images -->

![Lapis Notes logo](/favicon.svg)

<!-- example:escaping -->

\*This is literal text, not italic.\*

1\. This line is not a list item.

<!-- example:pipe-table -->

| Project | Stage | Hours |
| :------ | :---: | ----: |
| Field notes | Draft | 2 |
| Map review | Ready | 12 |

<!-- example:spanning-table -->

| Project | Team | Task | Status |
| ------- | ---- | ---- | ------ |
| Field survey | Shared briefing | | Ready |
| ^ | Mapping | Check route | Draft |

<!-- example:grid-table -->

+------------+----------------+
| Activity   | Details        |
+============+================+
| Map review | Check the      |
|            | **north path** |
+------------+----------------+
| Share notes                 |
+-----------------------------+

<!-- example:checklist -->

- [ ] Draft the brief
  - [x] Collect the survey results
  - [ ] Add the map
- [x] Schedule the review

<!-- example:directives -->

:note[Keep the meeting notes short.]

::caption[Draft agenda]

:::context{title="Decision context"}
The team needs to **choose a route** before Friday.
:::

<!-- example:html -->

Press <kbd>Enter</kbd> to continue. <mark>Bring the site map.</mark>

<details>
<summary>Equipment checklist</summary>
A notebook, a pencil, and a charged camera.
</details>

<!-- example:code -->

Use the `status` property to filter notes.

```ts
const status = "ready";
const canPublish = status === "ready";
console.log(canPublish);
```

<!-- example:code-lines -->

```ts {2} showLineNumbers=10
const stage = "draft";
const reviewer = "Sam";
console.log(stage, reviewer);
```

<!-- example:vault-links -->

- [[Project Brief]]
- [[Project Brief#Summary]]
- [[Project Brief|Planning board]]
- [[Project Brief#^draft-check]]

<!-- example:standard-links -->

- [Lapis Notes](https://lapis.md)
- [Markdown basics](../markdown-basics/)
- [Shared brief](<https://example.com/Project Brief.md>)
- [Reference-style link][brief]
- <https://lapis.md>

[brief]: https://lapis.md/help/

<!-- example:embeds -->

![[Project Brief]]

![[Project Brief#Summary]]

![[lapis.svg|72]]

![[lapis.svg|72x72]]

<!-- example:tags -->

#research #project/roadmap

<!-- example:properties -->

---
status: active
tags:
  - writing
  - roadmap
aliases:
  - Planning board
due: 2026-06-12
related:
  - "[[Project Brief]]"
published: true
priority: 2
---

## Field survey

Review the map before the next site visit.

<!-- example:overview -->

## Field survey

**Bring the map** and _confirm the route_.

- [x] Reserve the equipment
- [ ] Share the plan

> [!tip] Keep the team in the loop
> Add the survey date to your daily note.

<!-- example:callout-titles -->

> [!TIP] Review the map before leaving
> Check that the **north path** is open.

> [!warning] Fieldwork starts at 08:00

<!-- example:nested-callouts -->

> [!question] Which route should we take?
>
> The team needs to choose between two options.
>
> > [!todo] Compare the routes
> >
> > - Check for road closures.
> > - Estimate travel time.
> >
> > > [!example] Record the decision
> > >
> > > ```text
> > > route: north
> > > reviewed: true
> > > ```

<!-- example:callout-embed -->

> [!info] Keep the brief with these notes
> See [[Project Brief|the project brief]] for background.
>
> ![[Project Brief#Summary]]

<!-- example:custom-callout -->

> [!decision] Use the north path
> We can reach the site without crossing the main road.
