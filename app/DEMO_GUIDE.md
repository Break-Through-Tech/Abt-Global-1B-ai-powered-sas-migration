# Star Ratings Studio: demo guide

Star Ratings Studio runs the Python translation of the CMS Overall Hospital Quality Star Rating SAS
package (Programs 0, 1 and 2, July 2025) and shows the results in a web app. This guide covers
setting it up on your laptop, what each part of the app does, and what to show Abt Global.

Do the setup **at least 30 minutes before the demo**. The first build takes 10 to 15 minutes.

---

## 1. Set it up (once, before the demo)

**You need:** Docker Desktop and about 5 GB of free disk space. No Python or Node.

1. **Install and start Docker Desktop** from https://www.docker.com/products/docker-desktop/.
   Open it and wait until it says Docker is running.

2. **Get the code.** Either:
   * With git:
     ```bash
     git clone --branch star-ratings-ui https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration.git
     cd Abt-Global-1B-ai-powered-sas-migration
     ```
   * Without git: download
     https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/archive/refs/heads/star-ratings-ui.zip,
     unzip it, and open a terminal in the unzipped folder.

3. **Build and start the app** (10 to 15 minutes the first time):
   ```bash
   docker compose up --build
   ```
   It is ready when the log shows `Uvicorn running on http://0.0.0.0:8000`. Leave this terminal open.

4. **Open http://localhost:8000.** On first start the app scores the July 2025 data by itself.
   Check that the left sidebar says **"9 of 9 tables match SAS"**. If it does, you are set.

### Add a second run so the Compare page works (5 minutes, recommended)

The Compare page needs two saved runs. There is only one real reporting period, so we use a clearly
labeled what-if: the July 2025 data without the HCP COVID-19 vaccination measure (a measure CMS has
proposed removing). In a **second** terminal, in the same folder:

```bash
docker compose exec star-ratings-studio python -c "import pandas as pd; df=pd.read_csv('data/Project_1/Starrating/alldata_2025jul.csv', dtype={'PROVIDER_ID': str}); df[['HCP_COVID_19','HCP_COVID_19_DEN']]=None; df.to_csv('/tmp/scenario_no_hcp_covid.csv', index=False)"
```

```bash
docker compose cp star-ratings-studio:/tmp/scenario_no_hcp_covid.csv .
```

Then in the app, go to **Run pipeline**, choose `scenario_no_hcp_covid.csv`, name the run
**Scenario: July 2025 without HCP COVID-19 measure**, and select **Run on this file**. You can also do
this upload live during the demo (it finishes in about a second).

The app still opens on the July 2025 reference run; the scenario is only used on Compare.

### On the day

* **Start:** open Docker Desktop, then run `docker compose up` in the folder (no `--build`). It starts
  in seconds and keeps your saved runs.
* **Stop:** press Ctrl+C in that terminal. Saved runs are kept for next time.
* **Port 8000 is busy:** another program is using it. Quit that program, or change `"8000:8000"` to
  `"8080:8000"` in `docker-compose.yml` and open http://localhost:8080 instead.
* **"Cannot connect to the Docker daemon":** Docker Desktop is not running. Open it and wait.
* Zoom the browser to 110 to 125% so the audience can read the screen share.

---

## 2. What's in the app

**Sidebar (left).** The **Viewing run** picker chooses which saved run every page shows. Under it are
the run's hospital counts, its SAS status ("9 of 9 tables match SAS") and **Download outputs** (every
output table as CSV plus a run record, in one zip). Then the pages:

| Page | What it shows |
|---|---|
| **Ratings** | The dashboard for one run. A map with one tile per state (switch between average rating, share rated 4 or 5 stars, and number rated), the count at each star level, national averages for the five measure groups, ratings within each peer group, and the highest and lowest states. Selecting a state filters the dashboard to it. |
| **Hospitals** | Every hospital, searchable by name, city or CCN (press `/` to search). Filter by state, star rating and peer group, sort any column, and download the filtered list. Selecting a hospital opens its detail. |
| **Hospital detail** | How one hospital's rating was built: whether it met the reporting thresholds, each measure group's score, weight and contribution to the summary score, and every measure. |
| **Compare runs** | Two saved runs side by side: rating counts, a movement grid (earlier rating by later rating), and every hospital that moved up, moved down, or gained or lost a rating. |
| **Run pipeline** | Score a new measure file (`.csv` or SAS `.sas7bdat`) or rerun the July 2025 reference. Also lists, renames and deletes saved runs. |
| **SAS parity** | The proof: each of the 9 output tables compared value by value with the SAS datasets. |
| **Report** | A one-run summary laid out for US Letter. Print it or save it as PDF from the browser. |
| **Methodology** | Each step of the calculation, the SAS program it replaces, and the Python module that does it. |
| **Help** | A glossary. Dotted-underlined words anywhere in the app also open short definitions. |

**Terms you may be asked about**

* **CCN:** CMS Certification Number, the hospital ID.
* **Measure groups:** Mortality, Safety of Care, Readmission, Patient Experience (22% weight each) and
  Timely & Effective Care (12%).
* **Summary score:** the weighted average of a hospital's group scores. A missing group's weight is
  shared among the others.
* **Reporting thresholds:** a hospital is rated only if 3 or more groups have at least 3 measures,
  including Mortality or Safety of Care.
* **Peer group:** rated hospitals are grouped by how many measure groups they report (3, 4 or 5), and
  stars are assigned within each group using k-means clustering, as in the SAS package.

---

## 3. What to show Abt Global (about 12 minutes)

The story in one line: **the Python translation reproduces the SAS package exactly, and the app makes
every rating explainable and repeatable for new quarters.**

1. **Open on Ratings (1 min).** "This is the July 2025 star rating, produced entirely in Python:
   4,566 hospitals scored, 2,891 rated (63%), 46 measures." Point at the map and the star counts.

2. **Prove it matches SAS (2 min). This is the most important part.** Open **SAS parity**.
   "All 9 output tables match the SAS datasets, including every hospital's star rating.
   1,100,645 values compared; the largest difference is 1.8e-13, which is floating-point rounding."
   Point at the run record: input fingerprint (SHA-256), Python and package versions. Every run
   saves this, so results can be audited later.

3. **Explain one rating (3 min).** Go to **Hospitals**, press `/`, type `Hospital for Special
   Surgery`, open it. Walk down the page: it met both reporting thresholds; the table shows each
   group score times its weight. Its summary score is +2.064, and most of it (+1.532) comes from
   Readmission. "Anyone can see why a hospital got its rating, without reading SAS code."

4. **Show how stars are assigned (1 min).** Back on **Ratings**, the peer group table: stars are
   assigned within each peer group, so a hospital is compared with hospitals that report as many
   measure groups.

5. **Run new data (2 min).** Open **Run pipeline**. "Next quarter, a new CMS file is uploaded here and
   scored in seconds, with no SAS licence." If you did not add the scenario during setup, upload it
   now.

6. **Compare runs (2 min).** Open **Compare runs** (reference vs. the scenario). "Dropping one measure
   moves 107 hospitals up and 47 down, and 5 lose their rating." Good detail if there is time:
   Banner Heart Hospital's summary score goes *up* slightly but it drops from 3 to 2 stars, because
   the k-means cut points move whenever any measure changes. **Say clearly this is a what-if, not a
   CMS release.**

7. **Hand-off material (1 min).** Show **Report** (print or save as PDF) and **Download outputs**
   (all tables as CSV plus the run record).

**Say these limits up front** (they build trust):

* These are **reproduced** ratings for validation, not official CMS publications.
* Measure lists are copied from the SAS program for July 2025. If CMS adds, removes or reclassifies a
  measure in a later release, `data/Project_1/src/program_0/measures.py` must be updated to match.
* The app has no login yet, so it should run on a laptop or a restricted network, not the open internet.
* Hospital names come from CMS's Hospital General Information file. They are for display only; the
  pipeline never reads that file, so it cannot change a rating.

### Likely questions

* **"How do we know it's right?"** SAS parity page: every table, every value, every star rating.
* **"What happens next quarter?"** Upload the new file on Run pipeline. If CMS changed the measure list,
  update `measures.py` first.
* **"Can we get the data out?"** Download outputs on any run, or Download this list on Hospitals.
* **"Where does it run?"** Anywhere Docker runs. One image holds the pipeline and the web app.
