# Test case sheet

Copy this table into your tracker or open `test-case-sheet.csv` in Excel or Google Sheets.

| id | title | preconditions | steps | expected | actual | status | notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TC-001 | Log in with a valid account | An active account exists | 1. Open the login page 2. Enter the email and password 3. Press Log in | You land on the home page and see your name | | Not run | Example row: replace it with your own |
| TC-002 | Log in with a wrong password | An active account exists | 1. Open the login page 2. Enter the email and a wrong password 3. Press Log in | A clear error appears, and the page does not say whether the email exists | | Not run | Example row |
| TC-003 | Add an item to the cart with quantity zero | The cart is empty, one product is on screen | 1. Set the quantity to 0 2. Press Add to cart | The item is not added and a message explains why | | Not run | Boundary value: try 0, 1, the maximum, and one above it |

## Columns
- **id**: a short unique name so people can refer to the case.
- **title**: what is being checked, in one line.
- **preconditions**: what must be true before you start.
- **steps**: numbered actions, written so a colleague could follow them.
- **expected**: what should happen.
- **actual**: what did happen. Leave blank until you run it.
- **status**: Not run, Passed, Failed, or Blocked.
- **notes**: anything that helps the next person.
