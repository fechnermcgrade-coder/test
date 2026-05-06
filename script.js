const form = document.querySelector("#messageForm");
const nicknameInput = document.querySelector("#nickname");
const contentInput = document.querySelector("#content");
const nicknameError = document.querySelector("#nicknameError");
const contentError = document.querySelector("#contentError");
const formMessage = document.querySelector("#formMessage");

function clearFeedback() {
  nicknameError.textContent = "";
  contentError.textContent = "";
  formMessage.textContent = "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearFeedback();

  const nickname = nicknameInput.value.trim();
  const content = contentInput.value.trim();
  let isValid = true;

  if (!nickname) {
    nicknameError.textContent = "请先填写昵称";
    isValid = false;
  }

  if (!content) {
    contentError.textContent = "请先填写留言内容";
    isValid = false;
  }

  if (!isValid) {
    formMessage.textContent = "还有内容没有填写完整哦。";
    return;
  }

  form.reset();
  formMessage.textContent = "发布成功！当前为静态示例模式，留言不会真实保存。";
});
