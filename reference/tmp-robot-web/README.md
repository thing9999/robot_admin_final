# Robot Web App 

## Prerequisite

```bash
$ git submodule add http://source.lge.com/gitlab/ruben.choi/core-common.git src/common
$ git submodule add http://source.lge.com/gitlab/ruben.choi/core-web.git src/robot
$ git submodule update --init --recursive
$ git submodule update --remote
```

To deinit:

```bash
$ git submodule deinit -f src/robot
$ rm -rf .git/modules/src/robot
$ git rm -f src/robot
```

