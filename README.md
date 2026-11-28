# Majick Studies: Aetheria source repository

## Source of truth and release policy

Develop and test only in majick-studies-assets/app on main. Aetheria is the deployment mirror, not a second development branch. Every release records the exact upstream SHA in UPSTREAM_COMMIT and README. Copy the app from that commit, excluding only the frozen-source comparison test (which runs upstream); verify all other tracked app files match before publishing. Keep the Pages workflow in the deployment repository. Never copy user data or credentials. Real legacy import and PR #308 remain separate and require explicit owner approval.
