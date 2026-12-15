# AI-Powered SAS Migration with Abt Global

---

### 👥 **Team Members**

| Name             | GitHub Handle | Contribution                                                             |
|------------------|---------------|--------------------------------------------------------------------------|
| Christa Kulanda  | [@cmkulanda ](https://github.com/cmkulanda)   | Star Macro & Program 0: translated and tested helper functions |
| Diane Chege      | [@dianecheg ](https://github.com/dianecheg)  | Prompt Engineer: wrote AI guidelines and built the prompt library |
| Grace Petrov     | [@gpetrov2024](https://github.com/gpetrov2024)| Program 1 & Web App: translated and validated group scores, connected the full pipeline, and built the Star Ratings Studio app |
| Sahed Saad       | [@sahed-saad](https://github.com/sahed-saad)   | Program 2: built the loader, summary score, and tests |
| Maria Larson     | [@Mlars290](https://github.com/Mlars290)   | Documentation Lead: set up uv and the PR review process; managed the project board |
| Fiona Herzog     | [@fiherzog ](https://github.com/fiherzog)    | Program 0: translated and validated against SAS output |
| Francis Adom     | [@IngFrancis](https://github.com/IngFrancis) | K-means helper functions |

---

## 🎯 **Project Highlights**

- Translated the SAS pipeline behind CMS's Overall Hospital Quality Star Ratings into Python for Abt Global. CMS shares this code only in SAS or R, so a Python version opens it to many more people.
- Matched the SAS star rating for all 4,566 hospitals in the July 2025 data, with all nine output tables agreeing within numerical precision.
- Built a repeatable AI-assisted workflow, with a prompt library, automated validation against SAS output, and human review of translated code.
- Built Star Ratings Studio, a web app that runs all three programs together and lets users explore, compare, and export the ratings.

<p align="center">
  <img width="900" alt="Star Ratings Studio ratings dashboard for July 2025, with a map of average star rating by state, the distribution of 1 to 5 star ratings, and national averages by measure group" src="docs/images/star-ratings-dashboard.png" />
</p>

---

## 👩🏽‍💻 **Setup and Installation**

We use uv to manage our Python environment. Dependencies are listed in `pyproject.toml`, and `uv.lock` pins the exact versions. Docker is only used for the Star Ratings Studio app and isn't needed to run the programs.

* Clone the repository: `git clone https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration.git`
* Install dependencies: `uv sync`
* Add a new library: `uv add <library>`
* Run the tests: `uv run pytest`
* Before pushing code, read [CONTRIBUTING.md](https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/blob/main/CONTRIBUTING.md). Team decisions are logged in [DECISIONS.md](https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/blob/main/DECISIONS.md).

### Run the programs

Run them one at a time, from the repo root. Program 2's `kmeans.py` runs the earlier Program 2 steps itself and writes the final star ratings (`data/Project_1/Python Output CSV/program_2/STAR_2025JUL.csv`).

```
cd data/Project_1/src
uv run python -m program_0
uv run python -m program_1
cd ../../..
uv run python data/Project_1/src/program_2/kmeans.py
```

The commands above run each program separately, and Program 2 reads SAS's Program 1 output files. To run all three programs together, use the Star Ratings Studio app. Step-by-step commands for each program are in the README in its folder under `data/Project_1/src/`.

### Run the Star Ratings Studio app

The app runs Programs 0, 1 and 2 together and shows the results in your browser. With Docker running, from the repo root:

```
docker compose up --build
```

Then open http://localhost:8000. See [app/README.md](https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/blob/main/app/README.md) for setup without Docker, and [app/DEMO_GUIDE.md](https://github.com/Break-Through-Tech/Abt-Global-1B-ai-powered-sas-migration/blob/main/app/DEMO_GUIDE.md) for a walkthrough of each page.

---

## 🏗️ **Project Overview**

This project is part of Break Through Tech's Fall 2026 AI Studio program, in partnership with our host company, **Abt Global**, a research, technical assistance, and evaluation organization working in public health, education, and international development.

Our challenge was to explore how AI and large language models can help modernize legacy analytics workflows. Many organizations, including public agencies like the Centers for Medicare & Medicaid Services (CMS), still rely on SAS systems. Migrating these to Python is typically a very manual and slow process that involves: code translation, testing, validation, and documentation.

Our goal was to use LLMs to help translate SAS code into Python, validate that the outputs match, flag discrepancies, and document the underlying data logic, with human review at every step. We evaluated our approach against a real SAS pipeline used to calculate CMS's Overall Hospital Quality Star Ratings. A successful outcome reduces manual migration effort while preserving accuracy and business knowledge for organizations moving off SAS.

---

## 📊 **Data Exploration**

* **Dataset:** SAS programs, datasets, and logs from the [CMS Overall Hospital Quality Star Rating SAS package](https://qualitynet.cms.gov/inpatient/public-reporting/overall-ratings/software), under 1GB total
* **Format:** Legacy SAS programs and datasets, provided in both `.sas7bdat` and `.csv` formats, plus a SAS log file and HTML procedure output
* **Contents:** Four SAS programs, one input dataset, and ten output datasets covering measure averages, national averages, and outcome/process/patient-experience scores
* **Structure:** The input has one row per hospital (4,566) and 93 columns, including 46 quality measures in five groups
* **What we did:** Reviewed the SAS code structure and macro logic, and conducted exploratory data analysis on the intermediate and final CSV outputs generated by the original SAS programs with pandas.

### Preprocessing and Assumptions

We kept the SAS program's preprocessing rules instead of designing our own, so the results stay comparable:

* **Measure filter:** A measure is used only if more than 100 hospitals report it. All 46 measures passed in the July 2025 data.
* **Hospital filter:** A hospital is kept only if it reports at least one included measure. All 4,566 hospitals passed.
* **Standardization:** Each measure is converted to a z-score using the sample standard deviation (n - 1).
* **Direction:** 33 measures where a lower value is better, such as mortality rates, are reversed so that a higher score always means better performance.
* **Missing values:** Missing values stay missing. Nothing is imputed or treated as zero.
* **Hospital IDs:** IDs are read as text wherever tables are joined, so leading zeros are kept (for example, `010001`).

### Insights

The graphs below come from our exploratory notebooks in [`notebooks/`](notebooks/), which analyze the original SAS output files.

**1. Missing data is common and uneven.** Hospitals differ in the services they provide, the patients they serve, and the number of qualifying cases they treat, so many measures do not apply to every hospital. The share of hospitals with no value ranges from 5.5% (`IMM_3`) to 85.8% (`HAI_4`), and 19 of the 46 measures are missing for more than half of hospitals. Source: [`eda_std_data_analysis.ipynb`](notebooks/eda_std_data_analysis.ipynb)

<p align="center">
  <img width="560" alt="Horizontal bar chart of the missing rate for each of 46 standardized measures, from 5.5% for IMM_3 to 85.8% for HAI_4" src="docs/images/eda-missing-rate.png" />
</p>

**2. Hospitals report very different numbers of measures.** Of the 11 readmission measures, 498 hospitals have all 11 and 244 have none. Each group score therefore has to average only the measures a hospital has. Source: [`eda_outcome_readmission.ipynb`](notebooks/eda_outcome_readmission.ipynb)

<p align="center">
  <img width="560" alt="Bar chart of the number of hospitals with each count of available readmission measures from 0 to 11. 244 hospitals have none and 498 have all 11" src="docs/images/eda-readmission-measures.png" />
</p>

**3. Some safety scores are extreme outliers.** Higher standardized scores mean better performance, and most hospitals fall near the average of 0. The long lower tails show a small number of hospitals performing far worse than average, down to 13.4 standard deviations below it for `HAI_1`. Source: [`eda_outcome_safety_validation.ipynb`](notebooks/eda_outcome_safety_validation.ipynb)

<p align="center">
  <img width="760" alt="Box plots of standardized scores for eight safety measures. Most values are near 0, with long lower tails reaching -13.4 for HAI_1" src="docs/images/eda-safety-distributions.png" />
</p>

**4. Three stars is the most common rating, and more than a third of hospitals are not rated.** To receive a star rating, a hospital must report at least three measures in each of at least three of the five groups, and one of those groups must be Mortality or Safety of Care. Of the 4,566 hospitals, 2,891 are rated and 1,675 (36.7%) do not meet this rule. Source: [`eda_star_2025july.ipynb`](notebooks/eda_star_2025july.ipynb)

<p align="center">
  <img width="560" alt="Bar chart of 2,891 rated hospitals by star rating: 233 with 1 star, 661 with 2, 939 with 3, 767 with 4, and 291 with 5" src="docs/images/eda-star-distribution.png" />
</p>

These findings shaped our main objective: reproduce SAS's filtering rules, statistical calculations, and missing values exactly, because a small change in how missing data is handled could change which hospitals are rated.

---

## 🧠 **Model Development**

### Methodology and Tool Selection

Rather than training a new machine learning model, our project leveraged existing large language models (LLMs) to assist in translating legacy SAS programs into Python while preserving their original statistical methods and business logic.

| Tool | Purpose and Justification |
| :--- | :--- |
| **Large Language Models (LLMs)** | Accelerate code translation, explain unfamiliar SAS operations, and identify potential discrepancies between implementations. |
| **Python** | Provide a widely adopted, open-source alternative to SAS that improves accessibility and maintainability. |
| **pandas** | Support data manipulation, filtering, aggregation, and statistical calculations. |
| **pytest** | Automate testing of individual functions and program outputs. |
| **datacompy** | Identify discrepancies between the original SAS and translated Python output tables. |
| **uv** | Maintain a consistent and reproducible Python environment across team members. |
| **GitHub** | Facilitate collaborative development, version control, documentation, and peer review. |

### AI-Assisted Translation Workflow

Our team developed a structured translation methodology that combined AI assistance, automated validation, and human oversight.

1. **Understand:** Use AI to explain the original SAS code, including its statistical operations, dependencies, and underlying business logic.
2. **Translate:** Generate equivalent Python code using standardized prompts that prioritize preserving the original SAS implementation rather than redesigning it.
3. **Cross-check:** Utilize a secondary AI model to identify discrepancies, unsupported assumptions, and potential translation errors.
4. **Validate:** Compare Python-generated outputs against the original SAS outputs through automated testing.
5. **Review:** Conduct peer reviews before approving and merging translated code into the repository.

Our prompt library and AI usage guidelines are documented in the [`ai/`](ai/) directory. Throughout this process, AI served as a translation assistant, while the original SAS outputs remained our source of truth.

### Pipeline Architecture

The CMS Overall Hospital Quality Star Rating methodology consists of three primary programs supported by a shared library of reusable helper functions.

| Component | Functionality |
| :--- | :--- |
| **Star Macros** | Provides reusable functions for hospital filtering, group scoring, reporting eligibility, clustering, and national benchmarking. |
| **Program 0** | Filters and standardizes hospital quality measures to establish a consistent scale for subsequent analysis. |
| **Program 1** | Calculates standardized scores across five healthcare quality measure groups: Mortality, Safety of Care, Readmission, Patient Experience, and Timely and Effective Care. |
| **Program 2** | Calculates weighted summary scores, determines reporting eligibility, establishes peer groups, and assigns hospital star ratings using K-means clustering. |

<p align="center">
<img width="955" height="285" alt="Abt Global 1B Transformation Process Visual" src="https://github.com/user-attachments/assets/671e5692-e37e-45a4-a09e-dc2f1f17f64b" />
</p>

The translated programs are integrated into an end-to-end Python pipeline that reproduces the original SAS rating methodology without requiring SAS software.

No additional model training or hyperparameter optimization was performed. Our primary objective was computational equivalence rather than predictive performance improvement.

---

## 💻 **Code Highlights**

The translated code is in `data/Project_1/src/`, with one folder per program and matching tests in `tests/`.

| File | Key function | What it does |
| :--- | :--- | :--- |
| `program_0/measures.py` | `MEASURE_GROUPS` | Lists the 46 measures, their five groups, and which ones are reversed. |
| `program_0/keep_hos.py` | `keep_hos()` | Keeps hospitals that report at least one included measure. |
| `program_0/standardize.py` | `run_program_0()` | Filters, standardizes, and reverses measures to build the analysis dataset. |
| `program_1/group_score.py` | `grp_score()` | Averages the measures a hospital reports in one group, then standardizes the result. |
| `program_2/summary_score.py` | `compute_summary_score()` | Combines the five group scores into one weighted score, adjusting the weights when a group is missing. |
| `program_2/report.py` | `report()` | Counts measures per group and decides whether a hospital can be rated. |
| `program_2/kmeans.py` | `compute_star_ratings()` | Reproduces SAS's two-step K-means clustering to assign 1 to 5 stars within each peer group. |
| `pipeline/run.py` | `run_pipeline()` | Runs Programs 0, 1 and 2 together in memory. |
| `pipeline/validate.py` | `validate_against_sas()` | Compares every Python output table with the SAS output. |
| `app/` (repo root) | | Star Ratings Studio: a FastAPI backend and a React frontend. |

---

## 📈 **Results & Key Findings**

### Computational Validation

The translated Python implementation was evaluated against the original July 2025 SAS outputs. Rather than measuring predictive accuracy against a newly trained model, we used computational equivalence to the original SAS implementation as our primary performance metric.

| Component | Validation Outcome |
| :--- | :--- |
| **Program 0** | Successfully translated and validated against SAS reference outputs. |
| **Program 1** | All five healthcare quality group tables matched the SAS outputs. |
| **Program 2** | All hospital star-rating assignments matched the SAS outputs. |
| **Integrated Pipeline** | All nine validated output tables matched within numerical precision. |
| **Maximum Numerical Difference** | 1.8 × 10⁻¹³ |
| **Hospital Rating Agreement** | 100% |
| **Core Test Suite** | 113 passed, 6 skipped |
| **Test Suite Including Web Application** | 124 passed, 5 skipped |

The SAS parity page in Star Ratings Studio shows this comparison for each output table:

<p align="center">
  <img width="900" alt="Star Ratings Studio SAS parity page, showing that all 9 Python output tables match the SAS outputs with 0 mismatches" src="docs/images/sas-parity.png" />
</p>

### Hospital Star Rating Distribution

The Python implementation reproduced the original SAS star-rating distribution for all 4,566 hospitals in the July 2025 dataset.

| Star Rating | SAS Output | Python Output | Difference |
| :--- | ---: | ---: | ---: |
| 1 Star | 233 | 233 | 0 |
| 2 Stars | 661 | 661 | 0 |
| 3 Stars | 939 | 939 | 0 |
| 4 Stars | 767 | 767 | 0 |
| 5 Stars | 291 | 291 | 0 |
| Not Rated | 1,675 | 1,675 | 0 |
| **Total** | **4,566** | **4,566** | **0** |

Of the 4,566 hospitals, 2,891 (63.3%) satisfied CMS's reporting eligibility criteria, while 1,675 (36.7%) did not receive a star rating.

### Key Findings

- **Computational Accuracy:** The Python implementation reproduced the original hospital star ratings without discrepancies in rating assignments.

- **Preservation of Business Logic:** Maintaining the original missing-value behavior, eligibility criteria, statistical calculations, and clustering methodology was essential to achieving equivalent results.

- **AI-Assisted Development:** LLMs supported the translation process, while automated testing and human review remained essential to verifying accuracy.

- **Accessibility and Maintainability:** Migrating the legacy SAS pipeline to an open-source Python environment reduces technical barriers to accessing and maintaining the rating methodology.

- **Practical Application:** Star Ratings Studio demonstrates how the translated pipeline can support interactive, accessible, and interpretable healthcare reporting tools.

---

## 💬 **Discussion and Reflection**

### What Worked

- **Testing each program against SAS's own outputs.** We validated each program separately before connecting them, so a mismatch could be traced to one step.
- **Copying SAS's arithmetic exactly.** For example, Program 1 multiplies a sum by `1 / count`, as SAS does, instead of calling a mean function. This kept differences at the level of floating-point rounding.
- **Treating AI as an assistant, not the source of truth.** Our guidelines had AI explain each SAS block before translating it, and required every result to be checked against SAS output.

### What Didn't Work, and Why

- **Validating against the CSV files alone.** Some SAS CSVs round values to six decimals, which limited how precisely we could compare results. We switched to the full-precision `.sas7bdat` files for Program 1 and the full pipeline.
- **Using a standard K-means function.** SAS picks its starting points from quintile medians, then clusters twice and limits the effect of outliers in the second pass. When we tested scikit-learn's default K-means on the same scores, 430 of the 2,891 rated hospitals received a different star rating. A custom version of SAS's method matched every hospital.
- **Writing Program 0 as a single file.** Our first version gave correct results, but we replaced it with separate modules. Programs 1 and 2 now reuse its measure lists.
- **Connecting the programs late.** We built the programs separately, so small differences, such as `provider_id` and `PROVIDER_ID`, had to be fixed before they could work together.

### Broader Implications

Although CMS publicly shares its Overall Hospital Star Ratings methodology to promote transparency, publicly available information is not necessarily accessible information. Limitations in the underlying code can create barriers to how healthcare metrics are analyzed, interpreted, and communicated.

While our solution does not directly serve patients, we hope it lays the foundation for more accessible and interpretable healthcare reporting tools, ultimately empowering individuals to make more informed decisions about their care.

---

## 🚀 **Next Steps**

With more time, we would:

- **Test another quarter of CMS data.** We have only validated against July 2025, so a second quarter would show whether the pipeline holds up when measures are added or removed.
- **Cover rare edge cases.** For example, we have not tested how SAS behaves when every hospital in a group has the same score.
- **Simplify quarterly updates.** The measure lists are copied by hand from the SAS program. A check that flags changes between quarters would reduce errors.
- **Prepare Star Ratings Studio for wider use.** This includes building out the backend, adding user accounts, and testing with screen readers.
- **Apply the workflow to other SAS programs.** This would show how well our prompts and validation steps work beyond this pipeline.

### Project Timeline

| Month | Milestone | Key Activities |
|---|---|---|
| **September** | Data Exploration & Setup | Explored SAS code structures, parsed sample datasets, and set up development environments. |
| **October** | Core System Development | Built translation modules, execution pipelines, and validation logic. |
| **November** | Pipeline Migration | Finalized and tested Programs 0 to 2 with validation, and finalized AI guidelines and docs. |

---

## 📝 **License**

This project is licensed under the [MIT License](https://mit-license.org/).

---

## 📄 **References**

* [CMS Overall Hospital Quality Star Rating Software Package](https://qualitynet.cms.gov/inpatient/public-reporting/overall-ratings/software)
* [GitHub Projects Documentation](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)

---

## 🙏 **Acknowledgements**

Thank you to our Challenge Advisor, **Anita Nti**, and our AI Studio Coach, **Nagalakshmi Pulivarthi**, for their guidance and support on this project.
