import { marked } from 'marked'
import { markedHighlight } from 'marked-highlight'
import markedKatex from 'marked-katex-extension'
import hljs from 'highlight.js/lib/common'
import DOMPurify from 'dompurify'
import 'katex/dist/katex.min.css'

// 代码块高亮：未知语言回退到 plaintext，避免抛错
marked.use(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext'
      try {
        return hljs.highlight(code, { language }).value
      } catch {
        return code
      }
    },
  }),
)

const math = markedKatex({ nonStandard: true, throwOnError: false, trust: false })
const inlineMath = math.extensions?.find((extension) => extension.name === 'inlineKatex')
if (inlineMath && 'tokenizer' in inlineMath && inlineMath.tokenizer) {
  // 支持紧贴中文的公式，同时避免把 $5 和 $10 这类金额识别成公式。
  const tokenize = inlineMath.tokenizer
  const singleDollarMath = /^\$(?!\s)(?:\\.|[^\\$\n])+?(?<!\s)\$(?![\d$])/
  inlineMath.tokenizer = function (source, tokens) {
    if (!source.startsWith('$$') && !singleDollarMath.test(source)) return
    return tokenize.call(this, source, tokens)
  }
}
marked.use(math)

marked.setOptions({
  gfm: true,
  breaks: true, // LLM 输出常以换行分段，开启后单换行渲染为 <br>
})

// 链接统一新窗口打开，并加 noopener 防 XSS / 隐私风险
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'A') {
    node.setAttribute('target', '_blank')
    node.setAttribute('rel', 'noopener noreferrer')
  }
})

/** 将 Markdown 渲染为安全的 HTML（公式、代码高亮与 XSS 清洗）。 */
export function renderMarkdown(content: string): string {
  const raw = marked.parse(content, { async: false }) as string
  return DOMPurify.sanitize(raw)
}
