# Dariia Kukla · AI automation and product engineering

[Українською](CASES.md) · [Interactive portfolio](https://perebendya.github.io/ai-automation-portfolio/?lang=en) · [LinkedIn](https://www.linkedin.com/in/dariia-kukla)

I build tools for decisions people make every week. At OBRIO, I helped recruiters find candidates and the growth team publish subscription funnels. My own projects include a job tracker I use and a board game finder that learns what a group wants to play.

<a id="tracker"></a>

## Tochka Rostu · Job application tracker

I built Tochka Rostu for my own job search. I wanted to see which openings to apply for today, what to prepare for each interview, and how far each application got. The tracker keeps the furthest interview stage and the outcome separately, so I can still see which applications reached a technical interview after they close.

On the Today tab, each golden leaf opens a recommended role. Mark it as applied and the leaf turns green. The public demo uses fictional openings and saves your changes in your browser. [Try the job tracker](https://perebendya.github.io/ai-automation-portfolio/tracker/?lang=en)

![The Today tab with three recommended roles, one application sent today and a tree showing 18 of 25 applications.](assets/tracker-cover-en.jpg)

<a id="meal-planner"></a>

## What's for dinner? · Meal planning and grocery shopping

I built a Mac app in SwiftUI to plan a week of meals for two. Codex suggests recipes that fit both our tastes and the time we have to cook. I can move meals around on the calendar and check the Today screen for leftovers and prep for tomorrow.

I connected Codex to Silpo, a Ukrainian supermarket, via MCP. It adds up the ingredients across recipes and checks what I have at home and what's already in my cart. It then compares prices and adds the missing items. I review the cart and place the order myself.

If I plan tomato soup for tomorrow, the app reminds me to soak the chickpeas the night before. After cooking, I confirm how much of each ingredient I used and how many portions are left. Codex uses the updated pantry the next time I shop. [Plan meals and check the cart](https://perebendya.github.io/ai-automation-portfolio/meals.html?lang=en) · [Implementation notes](meal-planner/README.en.md)

![The Today screen in Ukrainian shows a planned meal, leftover portions and a reminder to soak chickpeas for tomorrow.](assets/meal-planner-day.jpg)

## Board Game Finder

Four people, 45 minutes before dinner. Which game fits? For my System Analysis thesis, I built a recommender for 30,224 board games. Group size and time narrow the catalogue. Each answer reorders the shortlist and helps the finder choose its next question.

To try it, choose four players and a 45-minute limit. Say yes to light rules and Codenames moves ahead of 7 Wonders. You can open a game to see why it fits, or turn off the model to compare the ranking. I tested the model on seven held-out synthetic preference scenarios. It scored 0.8262 on NDCG@10, compared with 0.5359 for popularity alone. [Try the finder](https://perebendya.github.io/ai-automation-portfolio/boardgames.html?lang=en) · [Python implementation and model evaluation](board-game-finder/README.md#training-and-verification)

![Board Game Finder’s opening screen with the heading “What should we play tonight?”, the Find my game button and a pyramid of wooden Carcassonne pieces.](assets/boardgame-finder-opening-en.jpg)

Photo in the app by Mark Longair. [Original photograph](https://www.flickr.com/photos/mhl20/4269041592/) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/)

<a id="funnels"></a>

## From a Figma design to a live subscription funnel

I built most of the MCP platform OBRIO’s growth team used to turn a Figma design into a quiz, screen transitions and a paywall. I developed the localization tools and fixed a retry that could create a second funnel after a timeout. Before publishing, the team could check where a button would lead and how its label read in each language.

I recreated this approval screen with a fictional reading quiz. The editor is checking a new stop before the paywall. [See the funnel review](https://perebendya.github.io/ai-automation-portfolio/?lang=en#funnels)

![Approval screen with the old and new destinations after a reading-goal question, plus both translations of the button.](assets/funnel-review-en.png)

<a id="search"></a>

## Candidate search in plain language

I built OBRIO’s recruiter search tool end to end, from importing and updating profiles to the search interface. A recruiter could ask for someone who had changed jobs in the past 90 days and had helped onboard new hires. A date filter checked the move. A pgvector search ranked relevant experience even when a profile used different words. I checked the results with recruiters using their own queries.

In the example below, Marta describes helping new teammates get started. Try both search methods to see why she appears in one set of results. [Compare the searches on fictional profiles](https://perebendya.github.io/ai-automation-portfolio/?lang=en#search)

![Candidate search with Marta Lisova selected. Her profile shows when she changed jobs and how she helped new teammates.](assets/candidate-search-en.png)

<a id="report"></a>

## Weekly moderation report in n8n

Every Friday, a manager at OBRIO reviewed Slack alerts and moderator replies across several channels. I built an n8n workflow that merges duplicate alerts and counts cases in JavaScript. Claude summarizes moderators’ comments and flags cases that need a second look. I estimate it saved the manager about four hours a week.

The demo has two weeks of fictional messages. Change a moderator’s decision and see which counts and notes change in the report. [Run the weekly report](https://perebendya.github.io/ai-automation-portfolio/report.html?lang=en#demo-title) · [Download the n8n workflow](https://perebendya.github.io/ai-automation-portfolio/weekly-report.json)

## AI Rental Assistant

I built a Telegram bot for finding flats across OLX, DIM.RIA and Telegram. A renter can ask for a double bed in their own words. The bot checks the listing and uses Gemini to inspect its photos. If the bed is out of frame and the listing gives no answer, it drafts a question for the owner.

Try the same request on nine Kyiv flats. The browser demo uses generated interiors and prepared photo observations so you can check the evidence behind each match. [Compare the flats](https://perebendya.github.io/ai-automation-portfolio/rental.html?lang=en) · [Bot source and screenshots](https://github.com/perebendya/ai-rental-assistant) · [Python ranking example](rental_demo.py)

![Three Kyiv flats ranked for a double bed and a desk by the window. The photo evidence shows the desk in all three and a visible bed in Solomianka.](assets/rental-shortlist-en.jpg)

<a id="projects"></a>

## Other work

<a id="growth"></a>

<details>
<summary><strong>Growth engineering</strong> · localization, releases and experiments</summary>

- **Localization** — built Python and Colab tools to merge reviewed copy, preserve prices and placeholders, and reuse translations across funnels.
- **Safe retries** — checked whether a timed-out write had succeeded before retrying, preventing duplicate funnels.
- **Experiments** — assembled quiz, paywall and upsell variants. Checked prices, right-to-left layouts and tracking events before rollout.
- **Handover** — wrote launch guides for funnels and documented the triggers and outputs of HR workflows and Slack apps.

</details>

<a id="operations"></a>

<details>
<summary><strong>Recruiting, support and HR</strong> · tools and integrations</summary>

- **Shared sourcing app** — contributed read-only monitoring views, role-based access and clearer profile-change notifications.
- **Grafana and Slack** — proposed a dashboard for profile changes and set up alerts for updates that needed attention.
- **Jira and Zendesk** — reopened linked support tickets when engineering closed an issue, with the outcome attached.
- **HR workflows** — restored onboarding, offboarding and peer-review integrations after a migration.
- **Benefits requests** — built the n8n step that checks a request against policy and gives the approver a reasoned recommendation.
- **Employee Slack apps** — maintained recognition, merchandise and celebration tools. Added anniversary rewards and manager reminders.

</details>

<a id="analytics"></a>

<details>
<summary><strong>Analytics and research</strong> · events, experiments and staffing</summary>

- **Product analytics** — specified iOS, Android and web events and worked through test scenarios with QA.
- **Employee recognition** — analysed managers’ usage in Python and presented the findings to HR.
- **Subscription experiment** *(training)* — compared conversion and revenue in DuckDB and investigated a spike in session length.
- **Staffing forecast** *(training)* — estimated coverage by weekday and hour from marketplace demand and repeat chats.
- **Discovery** — researched expert discovery in a marketplace and career-change signals for recruiters.

</details>

<a id="independent"></a>

<details>
<summary><strong>Independent and client projects</strong> · teaching, browser tools and apps</summary>

- **Math tutor** — used lesson history to generate worksheets and answer keys. Prototyped interactive homework and skill tracking.
- **Chrome extension** — grouped tabs by tool and tested the classification rules.
- **Grocery search** — built a ChatGPT plugin on an existing grocery MCP service to compare prices and promotions.
- **Client website** — delivered a commissioned two-page portfolio.

</details>

<a id="university"></a>

<details>
<summary><strong>University projects</strong> · recommendations and data analysis</summary>

- **Board-game catalogue** — designed a PostgreSQL database, indexes and analytical queries. Modelled game localization as an ontology in separate coursework.
- **Marketing spend** — compared acquisition costs, revenue and return in Python and proposed a budget shift.
- **Graph analysis** — compared centrality measures and identified communities in a generated network.

</details>
