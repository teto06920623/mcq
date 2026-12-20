#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <emscripten/emscripten.h>

// هنا بتضمّن هيدرز PDFium أو MuPDF بعد تحميلها لبيئة wasm32-emscripten
// ولا تكتب محلّل PDF من الصفر.

static uint8_t *g_doc_bytes = nullptr;
static size_t g_doc_len = 0;

extern "C"
{

	EMSCRIPTEN_KEEPALIVE
	int engine_load(const uint8_t *data, int len)
	{
		if (g_doc_bytes)
		{
			std::free(g_doc_bytes);
			g_doc_bytes = nullptr;
		}
		if (!data || len <= 0)
			return -1;

		g_doc_bytes = static_cast<uint8_t *>(std::malloc(static_cast<size_t>(len)));
		if (!g_doc_bytes)
			return -2;
		std::memcpy(g_doc_bytes, data, static_cast<size_t>(len));
		g_doc_len = static_cast<size_t>(len);

		// TODO: افتح المستند من الذاكرة (g_doc_bytes, g_doc_len) في PDFium أو MuPDF
		// وأرجع عدد الصفحات الفعلي.
		return 0;
	}

	EMSCRIPTEN_KEEPALIVE
	void engine_get_page_size(int page_index, float *out_w, float *out_h)
	{
		// TODO: اقرأ عرض وارتفاع الصفحة رقم page_index (0-based) بالنقاط (72 DPI)
		*out_w = 612.0f;
		*out_h = 792.0f;
	}

	EMSCRIPTEN_KEEPALIVE
	uint8_t *engine_render(int page_index, int pixel_w, int pixel_h)
	{
		if (pixel_w <= 0 || pixel_h <= 0)
			return nullptr;
		size_t byte_len = static_cast<size_t>(pixel_w) * static_cast<size_t>(pixel_h) * 4;
		uint8_t *out = static_cast<uint8_t *>(std::malloc(byte_len));
		if (!out)
			return nullptr;
		std::memset(out, 255, byte_len);

		// TODO: ارسم الصفحة داخل out كـ RGBA (لو PDFium يطلع BGRA اقلب القناتين B و R هنا)
		return out;
	}

	EMSCRIPTEN_KEEPALIVE
	void engine_free_buf(uint8_t *ptr)
	{
		std::free(ptr);
	}

	EMSCRIPTEN_KEEPALIVE
	void engine_close()
	{
		// TODO: أغلق كائن المستند في PDFium أو MuPDF قبل تحرير الذاكرة
		if (g_doc_bytes)
		{
			std::free(g_doc_bytes);
			g_doc_bytes = nullptr;
		}
		g_doc_len = 0;
	}

} // extern "C"
