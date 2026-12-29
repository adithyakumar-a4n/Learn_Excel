You don't need to learn this page by heart. Look up a word when you meet it in a project, a report, a job advert or an interview.

Companies don't always calculate the same word in the same way. This page gives the usual calculation and says where others are common. At work, always ask: **“How do we calculate this here?”**

## Before you trust a number

Ask four questions about each rate:

1. **What is on top?** For example: returned orders, or returned pieces?
2. **What is below?** All orders, or only the delivered ones?
3. **Which period?** A month, a year, or since the beginning?
4. **What is left out?** For example: cancelled orders and tests.

| Term | What it means | Calculation or example |
| Count | How many there are | 16 returned orders |
| Amount | How much money it is | ₹4,800 of returned orders |
| Share | A part of a whole, usually in percent | snacks ÷ all sales |
| Rate | How often something happens, compared with how often it could happen | returned orders ÷ all orders |
| Ratio | One number compared with another. It doesn't have to be a part of it | 3 guests for each table |
| Growth rate | The change compared with the start | (new − old) ÷ old |
| Percentage point | The plain difference between two percentages | from 10% to 12% = 2 percentage points |
| Index | Every value compared with a start value of 100 | value ÷ first value × 100 |

~~~xl Most often, or the highest rate?
tools: steps
start: D3
format: D2:D4 %1
try: More tea is sold | B2=800 ; C2=40 | select D2 | Twice as many cups of tea come back, but the rate stays the same.
try: Only 4 orders | B3=4 ; C3=1 | select D3 | One order out of four is 25%. With so few orders, a rate says almost nothing.
--- Returns
Item | Orders | Returned | Return rate
Tea | 400 | 20 | =C2/B2
Sandwich | 75 | 16 | =C3/B3
Cake | 150 | 6 | =C4/B4
~~~

Tea has the **most returns**: 20 orders. Sandwiches have the **highest return rate**: 21.3%. Both sentences are true, but they answer different questions.

~~~choice The return rate rises from 4% to 6%. Which sentence is right?
- It rose by 2% :: That would be from 4% to 4.08%.
* It rose by 2 percentage points :: You can also say: it rose by 50%, because 2 is half of 4.
- 2% more orders came back :: The rate doesn't tell you how many orders there were.
~~~

## Sales and profit

| Term | What it means | Calculation or example |
| Revenue | The money earned by selling, before any cost. This course calls it **income**. Tax that you only pass on, such as GST, is not part of it | price × quantity |
| Units sold | The number of pieces, not the money | 1,200 cups of tea |
| Orders | The number of purchases. One order can hold many pieces | 600 orders |
| Gross sales | All sales before anything is taken off | |
| Net sales | What is left of the gross sales | gross sales − returns − discounts |
| Average order value (AOV) | What one order brings | revenue ÷ orders |
| Cost of goods sold (COGS) | What the sold goods cost you | ingredients of the sold cakes |
| Gross profit | What is left after the goods | revenue − cost of goods sold |
| Operating expenses | Costs of running the business | rent, wages, advertising |
| Operating profit | What the business itself earns | gross profit − operating expenses |
| EBITDA | Profit before interest, tax, depreciation and amortisation | operating profit + depreciation + amortisation |
| Net profit | What is left after all costs, interest and tax | |
| Gross margin | Gross profit as a share of the revenue | gross profit ÷ revenue |
| Net margin | Net profit as a share of the revenue | net profit ÷ revenue |
| Markup | Profit compared with the **cost**, not with the price | (price − cost) ÷ cost |
| Market share | Your part of all sales in the market | own sales ÷ sales of the whole market |
| YoY and MoM | Year over year, and month over month | May 2026 compared with May 2025, or with April 2026 |
| YTD | Year to date: from the first day of the year until today | |
| Target, budget, forecast | What you want, what you plan to spend and earn, and what you now expect | |
| Target reached | How much of the target is done | actual ÷ target |

~~~xl Margin or markup?
tools: steps
start: B4
format: B2:B4 ₹ ; B5:B6 %1
try: The markup is 100% | B3=50 | select B5 | You doubled the cost, but the margin is only 50%.
try: Sold below cost | B3=120 | select B4 | Now both are negative.
--- Cake
Measure | Value
Price | 100
Cost | 60
Gross profit | =B2-B3
Margin: profit ÷ price | =B4/B2
Markup: profit ÷ cost | =B4/B3
~~~

**Easily mixed up**

- **Revenue and profit:** a shop can sell more and still earn less.
- **“Best-selling item”:** by pieces or by money? The cheapest item often wins by pieces, and an expensive one by money. Say which one you mean.
- **“Margin” alone:** ask if it is the gross or the net margin.

## Customers and marketing

| Term | What it means | Calculation or example |
| Impressions | How often an ad was shown. One person can count many times | 50,000 |
| Reach | How many different people saw it | 18,000 people |
| Click rate (CTR) | The share of impressions with a click | clicks ÷ impressions |
| Conversion rate | The share of clicks or visits that end with the goal, such as an order | orders ÷ clicks, or orders ÷ visits |
| Bounce rate | The share of visits that ended without real interest. Google Analytics counts a visit that was shorter than 10 seconds, with only one page and no important action | such visits ÷ all visits |
| Cost per click (CPC) | What one click costs | advertising ÷ clicks |
| Cost per order (CPA) | What one order costs in advertising | advertising ÷ orders |
| Customer acquisition cost (CAC) | What one **new** customer costs, with all marketing and selling costs | marketing and selling costs ÷ new customers |
| ROAS | Return on ad spend: the **revenue** for each rupee of advertising | revenue from ads ÷ advertising |
| ROI | Return on investment: the **profit** for each rupee spent | (gain − cost) ÷ cost |
| Lead | A person who showed interest and could become a customer | left a phone number |
| Cart abandonment rate | The share of started baskets that are never paid | unpaid baskets ÷ all baskets |
| Customer retention rate | The share of customers from the start who are still there at the end. New ones don't count | customers from the start who stayed ÷ customers at the start |
| Churn rate | The share of customers from the start who left | customers from the start who left ÷ customers at the start |
| Repeat purchase rate | The share of customers who bought more than once | customers with 2 or more orders ÷ all customers |
| Average revenue per user (ARPU) | What one customer brings in a period | revenue ÷ customers |
| Customer lifetime value (CLV) | What a customer brings in the whole time. Careful companies count the profit, not the revenue | gross profit per order × orders per year × years |
| MRR and ARR | Revenue from subscriptions that repeats each month, or each year | 200 customers × ₹500 = MRR of ₹1,00,000 |
| CSAT | The share of satisfied answers in a survey | answers 4 and 5 ÷ all answers |
| NPS | Would people recommend you, from 0 to 10? The result lies between −100 and 100 and is **not** a percentage of happy customers | % with 9 or 10 − % with 0 to 6 |
| Cohort | A group that began at the same time, followed over the months | everybody who first bought in January |

**Easily mixed up**

- **ROAS and ROI:** an ad costs ₹1,000 and brings ₹3,000 of revenue. The ROAS is 3. If the goods cost ₹1,800, only ₹200 is left after goods and advertising, so the ROI is 20%.
- **Cost per order and CAC:** an old customer who orders again counts in the first one, but not in the second.
- **Conversion rate:** per click, per visit and per visitor give three different numbers.
- **Churn and retention:** together they are 100%, if both follow the same customers over the same period.

## Employees

| Term | What it means | Calculation or example |
| Headcount | The number of people | 12 people |
| FTE | Full-time equivalent: working hours as full-time jobs | two half-time people = 1 FTE |
| Attrition rate | The share of employees who left in a period | people who left ÷ average number of employees |
| Employee turnover rate | In many companies the same number as attrition. Others separate them: **turnover** counts everybody who left, and **attrition** only the jobs that were not filled again | people who left ÷ average number of employees |
| Voluntary and involuntary | The person decided to leave, or the company decided | a new job, or a dismissal |
| Employee retention rate | The share of people from the start who are still there | people from the start who stayed ÷ people at the start |
| Absence rate | The share of planned working days that were missed | missed days ÷ planned days |
| Attendance rate | The share of planned days that were attended | attended days ÷ planned days |
| Vacancy rate | The share of jobs with nobody in them | open jobs ÷ all jobs |
| Time to fill | From the start of the search for a job until somebody accepts | 45 days |
| Time to hire | From the first contact with this person until they accept | 20 days |
| Offer acceptance rate | The share of job offers that were accepted | accepted offers ÷ offers |
| CTC | Cost to company: everything the employer pays for a person in a year | salary, bonus and contributions |
| Gross salary | The salary before tax and other deductions | |
| Net salary | What arrives in the bank account, also called take-home pay | gross salary − deductions |

~~~xl Attrition and retention don't add up to 100%
tools: steps
start: B7
format: B7:B9 %1
try: No new people left | B4=0 ; B5=55 | select B7 | Even now the sum is not 100%, because the attrition rate divides by the average.
--- Team
Measure | Value
People on 1 January | 50
Left, and were there on 1 January | 5
Left, but joined during the year | 2
People on 31 December | 53
 |
Attrition rate | =(B3+B4)/AVERAGE(B2,B5)
Retention rate | =(B2-B3)/B2
Together | =B7+B8
~~~

**Easily mixed up**

- **Attrition and churn:** employees leave, so it is attrition. Customers leave, so it is churn. Some people use both words for both, so name the group: “customer churn rate”.
- **Attrition rate and share of a group:** “30% of the people with a low rating have left since 2020” is a share over several years. It is not a yearly attrition rate.
- **CTC and take-home pay:** the second one is much lower. Ask which one a salary list shows.

## Stock, delivery and quality

| Term | What it means | Calculation or example |
| Stock on hand | What lies in the store now | opening stock + in − out |
| Average stock | The usual level in a period | (stock at the start + stock at the end) ÷ 2 |
| Stock turnover | How often the stock is sold in a year | cost of goods sold ÷ average stock |
| Days in stock | How long goods lie there on average | 365 ÷ stock turnover |
| Days left (days of supply) | How long the stock lasts from today | stock now ÷ used per day |
| Lead time | From the order until the goods arrive | 10 days |
| Safety stock | Extra stock for late deliveries and busy days | use of 3 spare days |
| Reorder point | The stock level at which you must order again | used per day × lead time + safety stock |
| Stockout | Nothing is left when somebody wants it | |
| Fill rate | The share of what was ordered that you could deliver at once from stock | delivered pieces ÷ ordered pieces |
| On-time delivery rate | The share of deliveries that came by the promised time | deliveries on time ÷ all deliveries |
| OTIF | On time **and** in full | orders that were both ÷ all orders |
| Cancellation rate | The share of orders that were stopped before delivery | cancelled orders ÷ all orders |
| Return rate | The share of sold goods that came back | returned orders ÷ all orders, or returned pieces ÷ sold pieces |
| Refund rate | The share of orders where money was paid back. The goods don't have to come back | refunded orders ÷ all orders |
| Defect rate | The share of checked pieces with a fault | faulty pieces ÷ checked pieces |
| Shrinkage | Stock that is missing: stolen, broken or never written down | stock in the books − counted stock |
| Throughput | How much is finished in a period | 40 orders per hour |
| Capacity use | How much of the possible work is done | used hours ÷ possible hours |
| Backlog | Work that has arrived and isn't finished | 25 open orders |

**Easily mixed up**

- **Return, refund and cancellation:** a cancelled order was never delivered. A returned order was delivered and came back. A refund is about the money, and can happen with both.
- **Return rate by orders or by pieces:** somebody orders ten cakes and gives one back. That is one returned order out of one, but only one piece out of ten.
- **Stock turnover and employee turnover:** the first one counts how often goods are sold, the second one how many people leave.

## Accounting and cash

| Term | What it means | Calculation or example |
| Asset | Something the business owns or will receive | cash, stock, an oven |
| Liability | Something the business must pay | a loan, open bills |
| Equity | What would belong to the owners after all debts | assets − liabilities |
| Invoice | A bill: it asks for money | |
| Receipt | A proof that money was paid | |
| Accounts receivable | Money that customers still owe you | |
| Accounts payable | Money that you still owe suppliers | |
| Open | Not paid yet. The date for paying may still be in the future | |
| Overdue | Not paid, and the date for paying has passed | due on 30 June, and today is 5 July |
| DSO | Days sales outstanding: how long customers take to pay | receivables ÷ revenue × days in the period |
| Cash flow | The money that really came in and went out | money in − money out |
| Working capital | The money for daily business | assets of the next 12 months − debts of the next 12 months |
| Current ratio | Can the bills of the next 12 months be paid? | the same two numbers, divided |
| Fixed cost | Stays the same when you sell more | rent |
| Variable cost | Grows with each piece | milk |
| Contribution | What one piece pays towards the fixed costs | price − variable cost |
| Break-even point | The quantity where the profit is 0 | fixed costs ÷ contribution |
| CapEx | Money for things that last for years | a new oven |
| OpEx | Money for daily running costs | electricity |
| Depreciation | The cost of a lasting thing, spread over the years of its use | oven of ₹50,000 for 5 years = ₹10,000 a year |
| CAGR | The steady yearly growth that leads from the first to the last value | (last ÷ first)^(1 ÷ years) − 1 |

**Easily mixed up**

- **Profit and cash:** you sell today, and the customer pays in 60 days. The profit is there now, but the cash is not.
- **Open and overdue:** every overdue invoice is open, but not every open invoice is overdue.
- **CAGR and average growth:** a value rises by 50% and then falls by 50%. The average growth is 0%, but a quarter of the value is gone. The CAGR shows the loss: −13.4% a year.

## Projects and service

| Term | What it means | Calculation or example |
| Milestone | An important point in the plan | the kitchen is finished |
| Baseline | The first agreed plan, kept to compare with | |
| Effort | The working time | 2 people × 3 days = 6 days of work |
| Duration | The time from start to end | 3 days |
| Risk | Something that **could** go wrong | the oven may arrive late |
| Issue | Something that **has** gone wrong | the oven is late |
| Earned value | What the finished work is worth, according to the budget. See [[33]] | budget × finished share |
| SLA | Service level agreement: the promised service | an answer within 4 hours |
| First response time | From the question to the first answer | 2 hours |
| Resolution time | From the question to the solution | 2 days |
| Uptime | The share of time that a system works | 99.9% = about 43 minutes off in a month |

## Averages and statistics

| Term | What it means | Calculation or example |
| Average | The total divided by the number of values. One huge value can move it a lot | `AVERAGE` |
| Median | The value in the middle of the sorted list | `MEDIAN` |
| Weighted average | An average where large groups count more | total profit ÷ total revenue |
| Percentage | A part of 100 | 80% of the answers are right |
| Percentile | A place in the sorted list | 80th percentile: about 80% of the people have less |
| Budget variance | The difference from the plan | actual − budget |
| Variance in statistics | How far values are spread. It has nothing to do with a budget | `VAR.S` |
| Outlier | A value far away from the others. It can be a mistake, or the most interesting row | |
| Statistically significant | Chance alone would rarely give such a difference. It doesn't mean “large” or “important” | see [[29]] |
| Correlation | Two things move together. It doesn't prove that one causes the other | `CORREL` |

## One word, several meanings

These words cause the most misunderstandings at work. Say the longer name.

| Word | It can mean | Say instead |
| Turnover | Revenue (in British and Indian English), leaving employees, or how fast stock is sold | revenue, employee turnover, stock turnover |
| Return | Goods that come back, or the gain from an investment | return rate, ROI |
| Sales | The money, the pieces or the number of orders | revenue, units sold, orders |
| Income | Revenue, net profit or a person's salary. In this course: revenue | revenue, net profit, salary |
| Margin | Gross, operating or net margin, or even the profit in rupees | gross margin in percent |
| Variance | Difference from the budget, or spread of values | budget variance, statistical variance |
| Discount rate | How much a price is reduced, or the interest rate that turns future money into today's value | price discount, rate for the present value |
| Retention | Customers or employees who stay | customer retention, employee retention |
| Active customer | Logged in, or bought something? In the last 30 days, or in a year? | customers with an order in the last 30 days |
| Year | The calendar year, or the financial year. In India it runs from April to March | FY 2026–27 |

~~~choice A report says: “Turnover rose by 8%.” What do you do?
- Congratulate the sales team :: Perhaps more employees left.
- Warn the HR department :: Perhaps the revenue rose.
* Ask which turnover is meant, and how it is calculated :: One word, three meanings. The question takes ten seconds.
~~~

## How to write it in a report

| Not so clear | Clear |
| Sandwiches are returned most often | Sandwiches have the highest return rate: 16 of 75 orders (21.3%) |
| Tea is our best item | Tea sells the most pieces: 1,200 cups in 2026 |
| Delivery loses the most people | Delivery has the highest attrition rate in 2026 |
| Sales are up 20% | Revenue in 2026 is 20% higher than in 2025 |
| The rate fell by 2% | The rate fell by 2 percentage points, from 10% to 8% |

A good sentence names the measure, the period and the number behind a rate.
