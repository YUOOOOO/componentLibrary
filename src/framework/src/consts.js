import version from '@/../version.json'
export default {
  NAME_VERSION_ENV: process.env.VUE_APP_ITEMNAME + version.AssemblySemVer + '(' + process.env.VUE_APP_TITLE_SUFFIX + ')',
  // 弹窗类-全屏切换
  DIALOG_FULL_SCREEN: 'dialog-modal-fullscreen',
  // 弹窗类型-全屏
  DIALOG_TYPE_FULL_SCREEN: 'fullscreen',
  // 弹窗类型-局部弹窗-全屏遮罩
  DIALOG_TYPE_FULL_MASK: 'part-fullmask',
  // 弹窗类型-局部弹窗-局部遮罩
  DIALOG_TYPE_HALF_MASK: 'part-halfmask',
  // 上传支持通用类型
  UPLOAD_TYPES_ALL: 'application/pdf, image/jpeg, image/png, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/x-zip-compressed, application/x-compressed, application/x-tar, application/zip, text/plain',
  // 上传支持pdf类型
  UPLOAD_TYPES_PDF: 'application/pdf',
  // 上传支持视频类型
  UPLOAD_TYPES_VIDEO: 'video/mp4, video/webm, video/ogg',
  // 上传支持图片类型
  UPLOAD_TYPES_IMG: 'image/jpeg, image/png',
  // 上传支持压缩(zip,7z,tar)类型
  UPLOAD_TYPES_ZIP: 'application/x-zip-compressed, application/x-compressed, application/x-tar, application/zip',
  // 上传支持doc/docx类型
  UPLOAD_TYPES_DOC: 'application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  // 上传支持xls/xlsx类型
  UPLOAD_TYPES_EXCEL: 'application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  // 导航菜单class集合
  NAV_MENU_CLASS_LIST: 'iticon,el-icon-s-unfold,el-submenu__title,el-icon-s-cooperation,el-submenu__icon-arrow,el-icon-arrow-down',
  // minio签名-上传地址
  MINIO_SIGN_UPLOAD_URL: '/api/file-cloud-storage/genPresignedPutObjectUrl/',
  // minio签名-下载地址
  MINIO_SIGN_DOWNLOAD_URL: '/api/file-cloud-storage/add',
  // 字典通用接口
  AXIOS_DICTS_NORMAL: '/api/dicts/normal',
  // 分段上传-初始化{fileName}
  OBS_SIGN_PART_INIT: '/api/file-cloud-storage/sign/part-init/',
  // 分段上传-上传段{objectKey}
  OBS_SIGN_PART_UPLOAD: '/api/file-cloud-storage/sign/part-upload/',
  // 分段上传-结束{objectKey}
  OBS_SIGN_PART_COMPLETE: '/api/file-cloud-storage/sign/part-complete/',
  // 支持在线预览
  FILE_ONLINE_PREVIEW: ['pdf', 'jpg', 'jpeg', 'png', 'gif'],
}
