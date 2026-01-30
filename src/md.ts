import type { Item } from './req'

export const itemToMarkdown = (item: Item): string => {
  const el = document.createElement('textarea')
  /**
   * HN只有少数的HTML：
   * - 段落，只有<p>没有</p>
   * - 斜体<i></i>
   * - 链接<a>，链接文本就是URL截断，故只取URL。注意有nofollow属性
   * - 代码块，<pre><code></code></pre>，且内容前面必定空两格，故直接删去
   * - 理论上没有其他标签了，兜底全部删除
   * - HTML实体，理论上只有固定几种，但不确定，故都解析了
   * - 还需注意换行符，显示出来是空格。直接转为markdown换行符，行为一致
   */
  const convertText = (text: string, indent: string): string => {
    if (text.includes('<')) {
      text = text
        .replace(/<a href=['"]([^'"]*)['"] [^>]*>[^<]*<\/a>/ug, '&lt;$1&gt;') // 换成实体避免被删
        .replace(/<\/?i>/ug, '*')
        .replace(/<p>/ug, '\n\n')
        .replace(/<[^>]*>/ug, '')
    }
    if (text.includes('&')) {
      // https://stackoverflow.com/questions/7394748/whats-the-right-way-to-decode-a-string-that-has-special-html-entities-in-it
      // https://stackoverflow.com/questions/1912501/unescape-html-entities-in-javascript
      // https://stackoverflow.com/questions/1147359/how-to-decode-html-entities-using-jquery
      el.innerHTML = text
      text = el.value
    }
    return text.replace(/(\n+)/g, '$1' + indent)
  }

  const rec = (item: Item, indent: string): string => {
    const print = (str: string) => {
      if (markdown === '') markdown = str
      else markdown += '\n\n' + indent + str
    }

    let markdown = ''

    // 添加标题
    if (item.title) print(`# ${item.title}`)
    // 添加 URL
    if (item.url) print(item.url)
    // 添加作者和时间信息
    if (item.author) print(`${item.author} | ${item.created_at}`)

    // 添加文本内容
    if (item.text) print(convertText(item.text, indent))

    // 递归处理子项，使用无序列表格式
    const newIndent = indent + '  '
    for (const child of item.children) {
      print('- ' + rec(child, newIndent))
    }

    return markdown
  }

  return rec(item, '')
}

