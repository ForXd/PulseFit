# 脉练 PulseFit

一款支持离线使用的 Android 徒手训练 App。点一次开始即可跟随热身、动作、休息和放松的倒计时完成全程，结束后自动保存本机训练记录。休息剩 15 秒时，离线普通话语音会先报下一组动作，再提示姿势与发力要领。语音和倒计时提示音可独立开关，「外观与版本」可试听。可随时暂停、跳过当前段或选择深浅色外观。

四周计划面向健康成人入门者，每周安排三个不连续的训练日。六个主要动作覆盖蹲起、推力、伸髋、躯干稳定、提踵和肩胛控制，每次安排五个。具体时长为脉练编排，第 1–3 周渐进，第 4 周巩固。App 的「训练计划 → 查看计划依据」附有指南与动作说明。[ACSM 阻力训练指南](https://acsm.org/resistance-training-guidelines-update-2026/) · [NHS 居家力量练习](https://www.nhs.uk/live-well/exercise/strength-exercises/) · [ACE 肩胛稳定练习](https://www.acefitness.org/resources/everyone/exercise-library/249/prone-scapular-shoulder-stabilization-series-i-y-t-w-o-formation/)

普通话口令由 [MeloTTS](https://github.com/myshell-ai/MeloTTS) 离线合成，录音随 App 提供。小布问屏卡供用户手动唤起 ColorOS 系统助手时使用。

从本仓库的 **Releases** 下载稳定版本中的 **PulseFit.apk**。从 1.0.0 升级时先手动覆盖安装。1.1.0 起，App 启动时检查最新的稳定 Release（成功检查间隔六小时），也可以在「外观与版本」手动检查。确认下载后，App 校验包名、版本、签名，再交给 Android 安装。请使用原签名覆盖安装以保留训练记录。

## 构建与发布

构建需要 JDK 17 或 21、Android SDK Platform 35、Android Build Tools 35.0.0 和 zip。设置 ANDROID_HOME、PULSE_KEYSTORE 和 PULSE_PASSWORD_FILE，分别指向 SDK、原签名 PKCS12 和本地密码文件。签名别名为 pulsefit。

1. 在 android/AndroidManifest.xml 递增 versionCode 和 versionName，同时更新 web/app.js 的 APP_VERSION。
2. 运行 `scripts/build-apk.sh`，然后运行 `scripts/verify-release.sh v版本号`。提交源码与 dist/PulseFit.apk。
3. 推送对应的 v版本号 标签。Release 工作流会复核 APK 的签名、版本和资源，并创建包含 PulseFit.apk 的 GitHub Release。签名私钥保存在本地。
