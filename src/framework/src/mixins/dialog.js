import axios from 'axios'
import { post } from '@frame/utils/http.js'
export default {
  data() {
    return {
      // 校验参数
      validate: {
        random: null,
        fieldFilterList: [], // 过滤后字段name
        fieldFilterKeyList: [], // 过滤后字段key
        pass: true, // 校验 true通过 false不通过
        fieldTip: '' // 校验提醒
      },
      obs: {
        fileName: null,
        url: null, // 仅限分段上传-合并段用
        access_key_id: null, // 密钥AccessKeyId
        secret_access_key: null, // 密钥objectKey
        bucket: null, // 存储桶名称,
        key: null, // 存储对象名称
        uploadId: null, // 分段上传ID
      },
      propsList: [], // 字段key
      fieldList: [], // 字段name
      partUploadTotalCount: 0, // 分段上传总数
      partUploadStoreList: [], // 分段上传集合
      partUploadProgressPercent: 0, // 分段上传进度值
      partUploacTimer: null, // 分段上传定时器
      hasWatched: false, // 是否已监听分段上传
      btnLoading: false, // 按钮加载状态
      // 折叠参数
      collapseshow: {
        show1: true,
        show2: true,
        show3: true,
        show4: true,
        show5: true,
        show6: true,
        show7: true,
        show8: true,
        show9: true,
        show10: true,
        show11: true,
        show12: true,
        show13: true,
        show14: true,
        show15: true
      },
      // 弹窗参数
      dialog: {
        top: null,
        customTitle: '', // 自定义标题
        customClass: '', // 自定义类名
        fixedScreen: false, // 固定屏幕
        fixedWidth: 0, // 固定宽度
        fitWidth: false, // 适应宽度
        partFullScreen: false, // 局部全屏
        loadFinish: false, // 是否加载完成
        appendToSelector: null, // 挂载元素
        partialFullscreen: false, // 局部默认全屏
        page: false, // 页面化
        footerHidden: true, // el-dialog-footer是否隐藏
      },
      // 滚动到指定位置参数
      toScroll: {
        id: '', // 元素id
        class: '', // 元素class
        ref: '' // 组件ref
      }
    }
  },
  props: {
    show: Boolean,
    top: [String, Number],
    id: [String, Number],
    rowData: Object,
    fixedWidth: [String, Number],
    customTitle: [String, Number],
    appendToSelector: String,
    disabled: {
      type: Boolean,
      default: false
    },
    customClass: {
      type: String,
      default: 'dialog-compact-wrap'
    },
    // 标识符
    identify: {
      type: String,
      default: ''
    },
    checkField: {
      type: Boolean,
      default: false
    },
    fitWidth: {
      type: Boolean,
      default: false
    },
    fixedScreen: {
      type: Boolean,
      default: false
    },
    partFullScreen: {
      type: Boolean,
      default: false
    },
    page: {
      type: Boolean,
      default: false
    },
    footerHidden: {
      type: Boolean,
      default: true
    },
    // 栅栏
    fence: {
      type: Boolean,
      default: false
    },
    // 局部默认全屏
    partialFullscreen: {
      type: Boolean,
      default: false
    }
  },
  directives: {
  },
  computed: {
    routes() {
      return this.$route.path
    }
  },
  watch: {
    show: {
      handler(newV, oldV) {
        if (newV) {
          this.handleShowInit()
        } else {
          this.dialog.partFullScreen = false
          this.dialog.fixedScreen = false
          this.dialog.fitWidth = false
          this.dialog.loadFinish = false
          this.validate.pass = true
          this.validate.fieldFilterList = []
          // 延缓执行 仅是为效果
          // 在执行共用一个弹窗 分阶段任务时 控制还要做细化
          setTimeout(() => {
            this.onDialogResetBtnShow()
          }, 500)
        }
        this.$nextTick(() => {
          this.handleNestingMaskEach(newV)
        })
      },
      immediate: false,
      deep: true
    },
    // 监听分段上传索引变化
    partUploadStoreList: {
      handler(newV, oldV) {
        if (newV.length) {
          if (newV.length == this.partUploadTotalCount) {
            // 当 status:success && etag 时 全部上传完成
            const validateCheck = newV.every(part => part.status == 'success' && !!part.etag)
            if (validateCheck) {
              // 上线成功 执行合并接口
              this.partUploadProgressPercent = 100
            } else {
              // 通过etag监听是否全部上传完成, 当etag不存在时 存在上传异常项
              const findLoad = newV.every(part => !!part.etag)
              if (findLoad) {
                this.$confirm(
                  '存在未上传完成项 请重新上传',
                  '提示',
                  async () => {
                    // 重新上传失败项
                    newV.forEach(part => {
                      if (!part.etag) {
                        // 待整理
                        this.handlePartUploadAjax(part.data, part.file, part.partFile)
                      }
                    })
                  },
                  async () => {
                  },
                  {
                    okText: '重新上传',
                    cancelText: '取消'
                  }
                )
              }
            }
          } else {
            this.partUploadProgressPercent = 50
          }
        }
      },
      immediate: false,
      deep: true
    }
  },
  methods: {
    // 当show为true 初始化执行
    handleShowInit() {
      Object.keys(this.dialog).forEach(key => {
        this.dialog[key] = this[key]
      })
      this.dialog.loadFinish = true // 针对弱网环境 初始化加载完成
      this.$nextTick(() => {
        const dialogTablePlane = Array.from(document.querySelectorAll('.dialog-table-plane'))
        if (this.footerHidden) {
          dialogTablePlane.forEach(plane => {
            const elDialogFooter = Array.from(plane.querySelectorAll('.el-dialog__footer'))
            elDialogFooter.forEach(footer => {
              footer.classList.add('footer-hidden')
            })
          })
        } else {
          dialogTablePlane.forEach(plane => {
            const elDialogFooter = Array.from(plane.querySelectorAll('.el-dialog__footer'))
            elDialogFooter.forEach(footer => {
              footer.classList.remove('footer-hidden')
            })
          })
        }
        this.handleValidateProps()
      })
    },
    // 添加选中数据
    handleTableSelection(row) {
      this.tableSelectedList = row || []
    },
    // Promise表单校验
    formValidate() {
      return new Promise((resolve, reject) => {
        this.handleValidateProps()
        const validate = this.onDialogSubmit()
        if (validate) {
          resolve(validate)
        } else {
          this.onDialogClearLoading()
          reject(validate)
        }
      }).catch(error => {
        console.log(error)
      })
    },
    // 存取需校验的属性
    handleValidateProps() {
      const currentWrapAll = Array.from(document.querySelectorAll('.dialog-current-wrap'))
      if (!currentWrapAll.length) return false
      const dialogBox = Array.from(currentWrapAll[currentWrapAll.length - 1].querySelectorAll('.dialog-box'))
      if (dialogBox && dialogBox.length) {
        this.propsList = []
        this.fieldList = []
        dialogBox.forEach(div => {
          const divStyle = div.style && div.style.display
          // 当dialog-box及子元素tr隐藏时 校验不生效
          if (!divStyle || divStyle != 'none') {
            div.querySelectorAll('tr').forEach(tr => {
              const trStyle = tr.style && tr.style.display
              if (!trStyle || trStyle != 'none') {
                Array.from(tr.querySelectorAll('td')).forEach(td => {
                  // 取key
                  if (td.dataset && td.dataset.props && td.querySelector('div[validate="true"]')) {
                    this.propsList.push(td.dataset.props)
                  }
                  // 取name
                  if (td.dataset && td.dataset.names && td.querySelector('div[validate="true"]')) {
                    this.fieldList.push(
                      {
                        name: td.dataset.names,
                        key: td.dataset.props
                      }
                    )
                  }
                })
              }
            })
          }
        })
      } else {
        this.propsList = []
      }
    },
    /**
     * 设置校验按钮Loading状态
     * @returns {
     *  udids=null 无参数则代表所有按钮;
     *  udids='save, close' 有参数则代表设置按钮加载状态
     * }
     */
    onDialogBtnLoading(udids) {
      const udidArr = udids ? udids.split(',') : []
      if (udidArr.length == 0) {
        this.buttons = this.buttons.map(btn => {
          btn.loading = true
          return btn
        })
        return false
      }
      udidArr.forEach(udid => {
        this.buttons = this.buttons.map(btn => {
          if (udid == btn.udid) {
            btn.loading = true
          }
          return btn
        })
      })
    },
    // 清除按钮Loading
    onDialogClearLoading() {
      if (this.buttons && this.buttons.length > 0) {
        this.buttons = this.buttons.map(btn => {
          btn.loading = false
          return btn
        })
      }
    },
    /**
     * 设置校验按钮Show状态
     * @returns {
     *  udids=null 无参数则代表所有按钮都可见;
     *  udids='save, close' 有参数,则代表设置按钮可见
     * }
     */
    onDialogSetBtnShow(udids) {
      const udidArr = udids ? udids.split(',') : []
      if (udidArr && udidArr.length > 0) {
        this.buttons = this.buttons.map(btn => {
          if (!udidArr.includes(btn.udid)) {
            btn.show = false
          }
          return btn
        })
      }
    },
    // 重置按钮show为默认值
    onDialogResetBtnShow() {
      if (this.buttons && this.buttons.length > 0) {
        this.buttons = this.buttons.map(btn => {
          btn.show = true
          btn.loading = false
          return btn
        })
      }
    },
    /**
     * 取消操作
     * @returns { data: { upload: 表示多个附件重置 } }
     */
    onDialogCancle(data) {
      for (const key in this.query) {
        this.query[key] = null
      }
      if (data && data.upload) {
        const uploadFileList = data.upload.split(',') || []
        uploadFileList.forEach(uploadFile => {
          this.onDialogFileUploadEmpty(uploadFile)
        })
      } else if (this.uploadFile) {
        this.onDialogFileUploadEmpty(this.uploadFile)
      }
      this.$emit('close')
    },
    /**
     * 关闭操作
     * @returns { data: { upload: 表示多个附件重置 } }
     */
    onDialogClose(data) {
      for (const key in this.query) {
        this.query[key] = null
      }
      if (data && data.upload) {
        const uploadFileList = data.upload.split(',') || []
        uploadFileList.forEach(uploadFile => {
          this.onDialogFileUploadEmpty(uploadFile)
        })
      } else if (this.uploadFile) {
        this.onDialogFileUploadEmpty(this.uploadFile)
      }
      this.$emit('close')
    },
    // 提交操作
    onDialogSubmit() {
      const params = {}
      let validateLength = 0
      if (this.propsList.length > 0) {
        this.propsList.forEach(props => {
          for (const key in this.query) {
            if (props === key) {
              params[props] = this.query[props]
            }
          }
        })
        validateLength = Object.keys(params).filter(value =>
          ((this.query[value] && this.query[value].length == 0) || !this.query[value]) &&
          this.query[value] !== 0 &&
          this.query[value] !== false
        ).length
        // true通过 false不通过
        this.validate.pass = !(validateLength > 0)
      } else {
        this.validate.pass = true
      }
      this.validate.random = Math.random() * 100
      // 当checkField为true,需字段名校验
      if (!this.validate.pass && this.checkField) {
        this.validate.fieldFilterList = []
        this.validate.fieldFilterKeyList = []
        Object.keys(params).filter(value => {
          if (
            ((this.query[value] && this.query[value].length == 0) || !this.query[value]) &&
            this.query[value] !== 0 &&
            this.query[value] !== false
          ) {
            this.fieldList.forEach(item => {
              if (item.key == value) {
                this.validate.fieldFilterList.push(item.name || '未配置名称[' + item.key + ']')
                this.validate.fieldFilterKeyList.push(item.key)
              }
            })
          }
        })
        this.validate.fieldTip = `当前必填项还有${validateLength}个参数为空：${this.validate.fieldFilterList.join(' , ')}`
        this.$alert(this.validate.fieldTip, '参数校验', {
          dangerouslyUseHTMLString: true
        })
      }
      return this.validate.pass
    },
    /**
     * Input组件
     * @returns { value:值, param:字段, validate: 是否验证, trim: 两边空格清空 }
     */
    onDialogInput(value, param, validate, trim) {
      if (validate) {
        if (value) {
          this.query[param] = (trim && typeof value == 'string') ? value.trim() : value
        } else {
          this.query[param] = value
        }
        return false
      }
      // 用于规则校验
      if (this.rules && this.rules[param]) {
        this.rules[param] = { ...this.rules[param] }
      }
      this.query[param] = value
      // if (value) {
      //   this.query[param] = (trim && typeof value == 'string') ? value.trim() : value
      // } else {
      //   this.query[param] = value
      // }
    },
    /**
     * select组件
     * @returns { multiple: true多选 false单选 }
     */
    onDialogSelect(value, param, multiple) {
      if (multiple) {
        this.query[param] = value && value.length ? value : null
      } else {
        this.query[param] = (value || value === 0 || value === false) ? value : null
      }
    },
    /**
     * cascader组件
     * @param { value:值 }
     * @param { param: 字段 }
     * @param { node: 当前节点数据 }
     * @param { multiple: 多选 }
     * @returns { }
     */
    onDialogCascader(value, param, multiple, node) {
      if (multiple) {
        this.query[param] = value || null
      } else {
        this.query[param] = value.join()
      }
    },
    // datetime组件
    onDialogDateTime(value, type) {
      this.query[type] = value
    },
    // radio组件
    onDialogRadio(value, param) {
      this.query[param] = value
    },
    // 提交-附件校验
    onDialogFileValidate(params, uploadFile) {
      this.query[params] = uploadFile.fileList.length ? params : null
    },
    // 附件删除 uid: 为附件标识符
    onDialogLoadRemove(file, uploadFile) {
      if (file.uid) {
        const ids = []
        file.fileList.forEach(item => {
          ids.push(item.id)
        })
        this.query[file.uid] = ids.length > 0 ? ids.toString() : null
      }
      if (uploadFile) {
        uploadFile.fileList = file.fileList.length ? file.fileList : []
        uploadFile.storeFileList = file.fileList.length ? file.fileList : []
      }
    },
    // 附件-个数限制
    onDialogOnExceed(file, fileData) {
      fileData.storeFileList = []
      fileData.errorMsg = file.errorMsg
    },
    // 执行添加至appendToSelector元素内
    onDialogLoad(data) {
      if (data) {
        if (data.appendToSelector && data.element) {
          document.querySelector(data.appendToSelector).appendChild(data.element);
        }
      }
    },
    /**
     * 附件-上传校验
     * @param { file: 文件数据 }
     * @param { fileData: 附件数据 }
     * @param { sizes: 大小限制 }
     * @param { msg: 错误信息 type: 类型校验, size: 大小校验 }
     * @param { extension: 支持匹配扩展后缀名校验 }
     * @returns { true, false }
     */
    onDialogUploadValidate(file, fileData, sizes, msg) {
      fileData.validate = false
      fileData.errorMsg = ''
      console.log(file)
      // accept为空时,则不进行类型校验
      if (!fileData.accept) {
        return
      }
      // 类型校验-当type类型为空时
      if (!file.file.type) {
        // 当fileData.extension.length>0时, 则进行扩展名校验
        if (fileData.extension && fileData.extension.length > 0) {
          // 如文件类型为: 分卷Zip压缩校验 格式为 "IT开发组.zip.001"
          const fileTypeZip = file.file.name.includes('.zip') && file.file.name.split('.zip')[1].length == 4
          // 如文件类型为: 非分卷Zip压缩校验 格式为 "IT开发组.zip"
          const fileType = file.file.name.replace(/.+\./, '')
          const fileTypeValidate = fileData.extension.indexOf(fileType.toLowerCase()) === -1
          if (fileTypeValidate && !fileTypeZip) {
            fileData.errorMsg = msg.type
            fileData.validate = true
            fileData.storeFileList = []
          } else {
            fileData.validate = false
            fileData.errorMsg = ''
          }
        } else {
          this.$error('文件类型捕获失败, 请配置文件类型或后缀名')
          fileData.errorMsg = msg.type
          fileData.validate = true
          fileData.storeFileList = []
        }
        return
      }
      // 类型校验-当type类型不为空时
      if (file.file.type && !fileData.accept.includes(file.file.type)) {
        fileData.errorMsg = msg.type
        fileData.validate = true
        fileData.storeFileList = []
        return
      }
      // 大小校验
      if (file.file.size / 1024 > sizes) {
        fileData.errorMsg = msg.size
        fileData.validate = true
        fileData.storeFileList = []
        return
      }
      if (file) {
        fileData.errorMsg = ''
      }
    },
    /**
     * 附件-上传接口
     * @param { minio: minio|obs模式 }
     * @param { partFile: 当启用分段上传模式且上传附件大于默认100M时, 启用分段上传模式; 反之则走minio/obs模式 }
     * @param { partSize: 启用分段模式时附件默认容量 }
     * @param { file: 上传附件对象集合 }
     * @returns {}
     */
    async onDialogHttpRequest(file, fileData) {
      const objFile = file.file.file
      const objFileSize = (objFile.size / (1024 * 1024)).toFixed(2)
      if (file.minio) {
        // minio|obs模式
        this.handleHttpRequestMinio(file, fileData)
      } else if (file.partFile) {
        if (objFileSize > file.partMinimumSize) {
          // 分段上传模式
          this.handleHttpRequestPartFile(file, fileData)
        } else {
          this.handleHttpRequestMinio(file, fileData)
        }
      } else {
        // 普通上传模式
        this.handleHttpRequest(file, fileData)
      }
    },
    // 分段上传-初始化
    async handleHttpRequestPartFile(file, fileData) {
      this.partUploadProgressPercent = 0
      const objFile = file.file.file
      // 校验不通过
      if (fileData.validate) {
        fileData.percent = 0
        fileData.loading = false
        fileData.disabled = false
        return false
      }
      await post(this.$consts.OBS_SIGN_PART_INIT + objFile.name, { data: {}, headers: { 'Content-Type': objFile.type } })
        .then((res) => {
          if (res && res.code == 0) {
            fileData.loading = true
            fileData.disabled = true
            this.obs.access_key_id = new URLSearchParams(res.body.url).get('AccessKeyId')
            this.obs.secret_access_key = res.body.objectKey
            // 上传obs签名
            this.handlePartFileObs(file, fileData, res.body, objFile)
          }
        }).catch((error) => {
          console.log(error)
        }).finally(() => {
        })
    },
    // 分段上传-初始化obs
    handlePartFileObs(file, fileData, data, objFile) {
      axios.post(
        data.url,
        {},
        {
          headers: { 'Content-Type': objFile.type }
        }
      )
        .then(response => {
          if (response && response.status == 200) {
            // 取XML格式中uploadId
            const domParser = new DOMParser()
            const responseData = domParser.parseFromString(response.data, "text/xml")
            this.obs.fileName = objFile.name
            this.obs.url = data.url
            this.obs.bucket = responseData.getElementsByTagName('Bucket')[0].textContent
            this.obs.Key = responseData.getElementsByTagName('Key')[0].textContent
            this.obs.uploadId = responseData.getElementsByTagName('UploadId')[0].textContent
            // 初始化分段上传
            if (this.obs.bucket && this.obs.Key && this.obs.uploadId) {
              this.handleHttpRequestPartUpload(file, fileData, data, this.obs.uploadId)
            }
          }
        }).catch(error => {
          console.log(error)
        }).finally(() => {
        })
    },
    // 分段上传-执行obs上传段
    handlePartUploadFileObs(file, chunk, url) {
      axios.put(
        url,
        chunk.file,
        {
          headers: { 'Content-Type': file.type },
        }
      )
        .then((response) => {
          if (response && response.status == 200) {
            // 监听是否上传完成
            const findIndex = this.partUploadStoreList.findIndex(
              obj => obj.uploadId == chunk.uploadId && obj.partNumber == chunk.partNumber
            )
            if (response.headers && response.headers.etag) {
              this.partUploadStoreList[findIndex].etag = JSON.parse(response.headers.etag)
            } else {
              this.partUploadStoreList[findIndex].etag = null
            }
          }
        })
        .catch(() => {
          const findIndex = this.partUploadStoreList.findIndex(
            obj => obj.uploadId == chunk.uploadId && obj.partNumber == chunk.partNumber
          )
          this.partUploadStoreList[findIndex].etag = null
        }).finally(() => {
        })
    },
    // 分段上传-执行obs合并段
    handlePartCompleteFileObs(file, fileData, url, uploadId) {
      // 按partNumber重新排序
      const partUploadList = this.partUploadStoreList.sort((a, b) => a.partNumber - b.partNumber)
      if (partUploadList && partUploadList.length > 0) {
        // 上传XML格式
        let xmlContent = `<CompleteMultipartUpload>`
        this.partUploadStoreList.forEach(chunk => {
          xmlContent += `<Part><PartNumber>${chunk.partNumber}</PartNumber><ETag>${chunk.etag}</ETag></Part>`
        })
        xmlContent += `</CompleteMultipartUpload>`
        axios.post(url, xmlContent, { headers: { 'Content-Type': file.type } }).then(response => {
          console.log(response)
          if (response && response.status == 200) {
            // 第3步完成后 获取文件的下载链接
            const fileOptions = {
              downloadFileUrl: this.$consts.MINIO_SIGN_DOWNLOAD_URL
            }
            this.getFileCloudStorageAdd(this.obs.fileName, this.obs.url, fileData, fileOptions, 'obs')
          }
        }).catch(error => {
          console.log(error)
        }).finally(() => {
        })
      }
    },
    // 分段上传-上传段
    async handleHttpRequestPartUpload(file, fileData, data, uploadId) {
      const objFile = file.file.file
      const partSize = file.partSize * 1024 * 1024 // 指定分段大小
      const lastPartSize = objFile.size % partSize // 计算最后一段大小
      this.partUploadTotalCount = Math.ceil(objFile.size / partSize) // 计算段数量
      this.partUploadStoreList = [] // 存储分段索引
      fileData.percent = 1 // 设置起始值,仅为了展示用
      console.log(lastPartSize)
      // 文件分片存储
      const chunkStoreFile = (file, partSize) => {
        let chunkCount = 0
        const chunkList = []
        while (chunkCount < file.size) {
          chunkList.push({
            file: file.slice(chunkCount, chunkCount + partSize),
            uploadId: uploadId,
            partNumber: chunkList.length + 1
          })
          chunkCount += partSize
        }
        return chunkList
      }
      const chunkFileList = chunkStoreFile(objFile, partSize)
      if (data.objectKey && data.url && chunkFileList.length) {
        chunkFileList.forEach(chunk => {
          this.handlePartUploadAjax(data, objFile, chunk)
        })
        // 执行代码监听
        this.handleSetUploadTimer(objFile, fileData, data, uploadId)
      }
    },
    // 设置监听
    handleSetUploadTimer(objFile, fileData, data, uploadId) {
      this.partUploacTimer = setInterval(() => {
        if (this.partUploadProgressPercent == 100) {
          clearInterval(this.partUploacTimer)
          this.partUploacTimer = null
          fileData.percent = 100
          // 分段上传-执行合并段
          setTimeout(() => {
            this.handlePartCompleteAjax(objFile, fileData, data, uploadId)
          }, 150)
        } else {
          // 进度上传完成项 进度值
          if (this.partUploadStoreList.length) {
            const findIndex = this.partUploadStoreList.findIndex(part => part.status == 'success' && !!part.etag)
            if (findIndex >= 0) {
              fileData.percent =
                Math.floor(
                  this.partUploadStoreList.filter(part => part.status == 'success' && part.etag).length /
                  this.partUploadStoreList.length * 100
                )
            } else {
              fileData.percent = 1
            }
          } else {
            this.handleClearUploadTimer(fileData)
          }
        }
      }, 2000)
    },
    // 清除监听
    handleClearUploadTimer(fileData) {
      if (this.partUploacTimer) {
        clearInterval(this.partUploacTimer)
        this.partUploacTimer = null
        fileData.percent = 0
        this.partUploadStoreList = []
      }
    },
    // 分段上传-执行上传段
    handlePartUploadAjax(data, file, chunk) {
      post(this.$consts.OBS_SIGN_PART_UPLOAD + encodeURIComponent(data.objectKey), {
        data: {
          partNumber: String(chunk.partNumber),
          uploadId: chunk.uploadId
        },
        headers: { 'Content-Type': file.type }
      })
        .then((res) => {
          if (res && res.code == 0) {
            this.partUploadStoreList.push({
              data: data,
              file: file,
              partFile: chunk,
              uploadId: chunk.uploadId,
              partNumber: chunk.partNumber,
              etag: '',
              status: 'success'
            })
            // 执行obs上传段
            this.handlePartUploadFileObs(file, chunk, res.body)
          } else {
            this.partUploadStoreList.push({
              data: data,
              file: file,
              partFile: chunk,
              uploadId: chunk.uploadId,
              partNumber: chunk.partNumber,
              etag: '',
              status: 'failed'
            })
          }
        }).catch(() => {
          const findIndex = this.partUploadStoreList.findIndex(part => part.partNumber == chunk.partNumber)
          if (findIndex == -1) {
            this.partUploadStoreList.push({
              data: data,
              file: file,
              partFile: chunk,
              uploadId: chunk.uploadId,
              partNumber: chunk.partNumber,
              etag: '',
              status: 'failed'
            })
          }
        }).finally(() => {
        })
    },
    // 分段上传-执行合并段
    handlePartCompleteAjax(file, fileData, data, uploadId) {
      post(this.$consts.OBS_SIGN_PART_COMPLETE + encodeURIComponent(data.objectKey), {
        data: {
          uploadId: uploadId
        },
        headers: { 'Content-Type': file.type }
      })
        .then((res) => {
          if (res && res.code == 0) {
            this.handlePartCompleteFileObs(file, fileData, res.body, uploadId)
          }
        }).catch((error) => {
          console.log(error)
        }).finally(() => {
        })
    },
    // 普通上传模式
    async handleHttpRequest(file, fileData) {
      fileData.loading = true
      if (!fileData.validate) {
        if (!fileData.url) {
          this.$warning('未配置附件URL')
          return
        }
        const formData = new FormData()
        formData.append('file', file.file.file)
        await post(fileData.url, formData)
          .then((res) => {
            if (res && res.code === 0) {
              fileData.storeFileList = []
              fileData.storeFileList.push({
                businessCode: res.body.businessCode,
                fileName: res.body.fileName,
                fileType: res.body.fileType,
                id: res.body.id,
                remark: res.body.remark,
                storageType: res.body.storageType,
                url: res.body.url
              })
              this.$success('上传成功')
            } else {
            }
          })
          .catch(() => { })
          .finally(() => {
            fileData.fileList = fileData.fileList.concat(fileData.storeFileList)
            if (this.query && fileData.uid) {
              const ids = []
              fileData.fileList.forEach(item => {
                ids.push(item.id)
              })
              this.query[fileData.uid] = ids.length > 0 ? ids.toString() : null
            }
            fileData.loading = false
          })
      } else {
        fileData.loading = false
      }
    },
    // 附件-minio获取签名
    async handleHttpRequestMinio(file, fileData) {
      const files = file.file.file
      const fileOptions = {}
      let request = null
      // 校验不通过
      if (fileData.validate) {
        fileData.loading = false
        return false
      }
      fileOptions.uploadFileUrl = this.$consts.MINIO_SIGN_UPLOAD_URL
      fileOptions.downloadFileUrl = this.$consts.MINIO_SIGN_DOWNLOAD_URL
      request = post(fileOptions.uploadFileUrl + files.name, { 'Content-Type': files.type })
      fileData.loading = true
      request.then((res) => {
        if (res && res.code === 0) {
          // 第2步，通过put方式上传附件到预签名地址
          this.putFile(files, res.body, fileData, fileOptions)
        }
      })
        .catch((error) => {
          console.log(error)
        })
        .finally(() => {
        })
    },
    // 通过put方式上传附件到预签名地址
    putFile(files, url, fileData, fileOptions) {
      const config = {
        headers: {
          'Content-Type': files.type // type类型
        }
      }
      axios.put(url, files, config).then((res) => {
        // 当status为 200 表示上传成功
        if (res.status == 200) {
          // 第3步，获取文件的下载链接
          this.getFileCloudStorageAdd(files.name, res.config.url, fileData, fileOptions)
        } else {
          this.$error('上传文件异常, 请重新上传')
        }
      }).catch((error) => {
        this.$error(error)
      })
    },
    // 获取文件的下载链接
    async getFileCloudStorageAdd(fileName, url, fileData, fileOptions, type) {
      let request = {}
      const params = {
        fileName: fileName,
        remark: "",
        url: url
      }
      request = post(fileOptions.downloadFileUrl, params)
      request.then((res) => {
        if (res && res.code === 0) {
          fileData.storeFileList = []
          const bodyUrl = type == 'obs' ? res.body.url : decodeURIComponent(res.body.url)
          fileData.storeFileList.push({
            businessCode: res.body.businessCode,
            fileName: fileName,
            fileType: res.body.fileType,
            id: res.body.id,
            remark: res.body.remark,
            storageType: res.body.storageType,
            url: bodyUrl
          })
          this.$success('上传成功')
        } else {
          this.$warning(res.msg)
        }
      })
        .catch(() => { })
        .finally(() => {
          fileData.fileList = fileData.fileList.concat(fileData.storeFileList)
          if (this.query && fileData.uid) {
            const ids = []
            fileData.fileList.forEach(item => {
              ids.push(item.id)
            })
            this.query[fileData.uid] = ids.length > 0 ? ids.toString() : null
          }
          fileData.loading = false
          fileData.percent = 0
          fileData.disabled = false
        })
    },
    // 兼容低版本循环弹窗遮罩值设置
    handleNestingMaskEach(Boolean) {
      const nestingMaskList = Array.from(document.querySelectorAll('.nestingmaskwrap'))
      if (!nestingMaskList.length) return false
      // 1.0弹窗
      const dialogExcelWrap = Array.from(document.querySelectorAll('.dialog-modal-wrap.dialog-excel-wrap'))
      // 2.0弹窗
      const dialogCurrentWrap = Array.from(document.querySelectorAll('.dialog-compact-wrap.dialog-current-wrap'))
      let excelMinValue = 0
      let currentMinValue = 0
      const excelList = []
      const currentList = []
      if (dialogExcelWrap.length) {
        dialogExcelWrap.forEach(item => {
          excelList.push(item.style.zIndex)
        })
        excelMinValue = Math.min.apply(null, excelList)
      }
      if (dialogCurrentWrap.length) {
        dialogCurrentWrap.forEach(item => {
          currentList.push(item.style.zIndex)
        })
        currentMinValue = Math.min.apply(null, currentList)
      }
      nestingMaskList.forEach(mask => {
        if (Boolean) {
          mask.style.opacity = 0
        } else {
          if (excelMinValue > currentMinValue) {
            if (dialogExcelWrap.length > dialogCurrentWrap.length) {
              mask.style.opacity = 0.5
            } else {
              if (dialogCurrentWrap.length) {
                mask.style.opacity = 0
              }
            }
          } else if (excelMinValue < currentMinValue) {
            mask.style.opacity = dialogCurrentWrap.length ? 0 : 0.5
          }
        }
      })
    },
    handleGetScroll(data) {
      this.toScroll = { ...data }
    }
  },
  created() {
  },
  mounted() {
    this.$nextTick(() => {
      // 针对在弱网环境下，弹窗加载慢，导致show无法监听到的情况
      if (this.show) {
        this.handleShowInit()
      } else {
        // 正常网络环境下
      }
    })
  }
}
