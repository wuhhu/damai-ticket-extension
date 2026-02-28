#!/bin/bash
# 构建大麦抢票插件

EXTENSION_DIR="damai-ticket-extension"
ZIP_NAME="damai-ticket-extension.zip"

echo "正在构建插件..."

# 创建临时目录
TEMP_DIR="/tmp/damai-build-$$"
mkdir -p "$TEMP_DIR"

# 复制所有文件（排除构建脚本和临时文件）
cp -r "$EXTENSION_DIR"/* "$TEMP_DIR/"
rm -f "$TEMP_DIR/build.sh"
rm -f "$TEMP_DIR/*.zip"

# 创建ZIP包
cd "$TEMP_DIR"
zip -r "../$ZIP_NAME" .

# 清理临时目录
cd -
rm -rf "$TEMP_DIR"

echo "插件已打包完成: $ZIP_NAME"
echo "你可以将此ZIP文件拖拽到 chrome://extensions/ 页面进行安装"